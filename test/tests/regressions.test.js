QUnit.module('Calendar regressions', function (hooks) {
    let $calendar;

    hooks.beforeEach(function () {
        $calendar = $('<div>').appendTo('#qunit-fixture');
    });

    hooks.afterEach(function () {
        $('#qunit-fixture').find('.bs-calendar').each(function () {
            $(this).bsCalendar('destroy');
        });
    });

    function nextTurn() {
        return new Promise(resolve => setTimeout(resolve, 0));
    }

    function onLoad($element = $calendar) {
        return new Promise(resolve => {
            $element.one('after-load.bs.calendar', (event, appointments) => resolve(appointments));
        });
    }

    function deferredSource() {
        const requests = [];
        return {
            requests,
            load(params) {
                return new Promise((resolve, reject) => requests.push({params, resolve, reject}));
            }
        };
    }

    function appointment(title, date = '2026-06-15') {
        return {id: title, title, start: date + ' 10:00:00', end: date + ' 11:00:00'};
    }

    QUnit.test('latest date wins when appointment and availability responses arrive out of order', async function (assert) {
        const appointments = deferredSource();
        const rules = deferredSource();
        $calendar.bsCalendar({
            startDate: '2026-06-15',
            startView: 'day',
            url: appointments.load,
            availabilityRules: rules.load
        });
        await nextTurn();

        $calendar.bsCalendar('setDate', '2026-06-16');
        await nextTurn();
        assert.strictEqual(appointments.requests.length, 2, 'the second date starts a new request');
        assert.strictEqual(rules.requests.length, 2);
        if (appointments.requests.length !== 2 || rules.requests.length !== 2) {
            appointments.requests[0].resolve([]);
            rules.requests[0].resolve([]);
            return;
        }

        const loaded = onLoad();
        appointments.requests[1].resolve([appointment('New date', '2026-06-16')]);
        rules.requests[1].resolve([{start: '2026-06-16 12:00:00', end: '2026-06-16 13:00:00', mode: 'blocked'}]);
        await loaded;

        appointments.requests[0].resolve([appointment('Old date')]);
        rules.requests[0].reject(new Error('Outdated availability request failed'));
        await nextTurn();
        assert.true($calendar.text().includes('New date'));
        assert.false($calendar.text().includes('Old date'));
        assert.strictEqual($calendar.find('[data-day-hour="12"]').attr('data-availability-rules-mode'), 'blocked');
        assert.false($calendar.data('bsCalendar').loading);
    });

    QUnit.test('a response for a destroyed instance cannot update its replacement', async function (assert) {
        const source = deferredSource();
        const rules = deferredSource();
        $calendar.bsCalendar({url: source.load, availabilityRules: rules.load});
        await nextTurn();
        $calendar.bsCalendar('destroy');

        const loaded = onLoad();
        $calendar.bsCalendar({
            startDate: '2026-06-15',
            url: () => Promise.resolve([appointment('Replacement')])
        });
        await loaded;

        source.requests[0].resolve([appointment('Destroyed')]);
        rules.requests[0].resolve([{start: '2026-06-15', end: '2026-06-15', mode: 'blocked'}]);
        await nextTurn();
        assert.true($calendar.text().includes('Replacement'));
        assert.false($calendar.text().includes('Destroyed'));
        assert.deepEqual($calendar.data('bsCalendar').availabilityRules, []);
    });

    QUnit.test('refresh accepts null and requests the selected view', async function (assert) {
        const initial = onLoad();
        $calendar.bsCalendar({startView: 'month'});
        await initial;
        assert.expect(3);
        $calendar.bsCalendar('refresh', null);

        const loaded = onLoad();
        $calendar.bsCalendar('refresh', {
            view: 'week',
            url(params) {
                assert.strictEqual(params.view, 'week');
                return Promise.resolve([]);
            }
        });
        assert.strictEqual($calendar.data('bsCalendar').view, 'week');
        await loaded;
        assert.true($calendar.find('[data-day-hour]').length > 0);
    });

    QUnit.test('compact week selects a day without reloading and navigates by full weeks', async function (assert) {
        const requests = [];
        const loaded = onLoad();
        $calendar.bsCalendar({
            locale: 'de-DE',
            views: ['weekCompact', 'monthCompact'],
            startView: 'weekCompact',
            startDate: '2026-01-31',
            startWeekOnSunday: true,
            url(params) {
                requests.push([params.view, params.fromDate, params.toDate]);
                return Promise.resolve([appointment('Saturday appointment', '2026-01-31')]);
            },
            formatter: {
                weekCompact(item, extras) {
                    return item.title + ' ' + extras.weekCompact.displayDate.date;
                }
            }
        });
        await loaded;

        const $days = $calendar.find('[data-week-compact-strip] button');
        assert.strictEqual($days.length, 7);
        assert.strictEqual($days.first().attr('data-compact-date'), '2026-01-25');
        assert.strictEqual($days.last().attr('aria-pressed'), 'true');
        assert.strictEqual($calendar.find('[data-appointment]').text(), 'Saturday appointment 2026-01-31');

        $days.first().trigger('click');
        assert.strictEqual($days.first().attr('aria-pressed'), 'true');
        assert.strictEqual($calendar.find('[data-appointment]').length, 0);
        const $agenda = $calendar.find('[data-week-compact-agenda]');
        assert.true($agenda.find('h2').is(':visible'));
        assert.true($agenda.find('h2').text().includes('25. Januar 2026'));
        assert.strictEqual($agenda.find('.bi-calendar2-x').length, 1);
        assert.true($agenda.text().includes('Keinen Termin gefunden'));

        let addedDate;
        $calendar.one('add.bs.calendar', (_event, entry) => {
            addedDate = entry.start.date;
        });
        $agenda.find('[data-week-compact-add]').trigger('click');
        assert.strictEqual(addedDate, '2026-01-25');
        assert.deepEqual(requests, [['week', '2026-01-25', '2026-01-31']]);

        const nextWeekLoaded = onLoad();
        $calendar.find('[data-week-compact-strip]').parent().find('[data-next]').trigger('click');
        await nextWeekLoaded;
        assert.deepEqual(requests[1], ['week', '2026-02-01', '2026-02-07']);
        assert.strictEqual($calendar.find('[data-week-compact-strip] [aria-pressed="true"]').attr('data-compact-date'), '2026-02-01');
    });

    for (const [view, addSelector] of [
        ['monthCompact', '[data-month-compact-add]'],
        ['weekCompact', '[data-week-compact-add]']
    ]) {
        QUnit.test(`${view} add uses an available time and respects a full-day block`, async function (assert) {
            const added = [];
            const loaded = onLoad();
            $calendar.on('add.bs.calendar', (_event, entry) => added.push(entry));
            $calendar.bsCalendar({
                views: [view],
                startView: view,
                startDate: '2026-12-22',
                availabilityRules: [
                    {start: '2026-12-22 09:00:00', end: '2026-12-22 17:00:00', mode: 'available'},
                    {start: '2026-12-23', end: '2026-12-23', mode: 'blocked'}
                ]
            });
            await loaded;

            const $add = $calendar.find(addSelector);
            $add.trigger('click');
            assert.deepEqual(added, [{
                start: {date: '2026-12-22', time: '09:00'},
                end: {date: '2026-12-22', time: '09:30'},
                view
            }]);

            $calendar.find('[data-compact-date="2026-12-23"]').trigger('click');
            $add.trigger('click');
            assert.strictEqual(added.length, 1, 'a blocked day does not emit an add event');
        });
    }

    QUnit.test('queryParams cannot mutate the request range and a failed callback can be retried', async function (assert) {
        let attempts = 0;
        const loaded = onLoad();
        $calendar.bsCalendar({
            startView: 'day',
            startDate: '2026-06-15',
            queryParams(params) {
                if (++attempts === 1) {
                    throw new Error('Temporary request setup error');
                }
                params.view = 'year';
                return {fromDate: '2000-01-01', teamId: 7};
            },
            url(params) {
                assert.strictEqual(params.view, 'day');
                assert.strictEqual(params.fromDate, '2026-06-15');
                assert.strictEqual(params.teamId, 7);
                return Promise.resolve([]);
            }
        });
        await nextTurn();
        assert.false($calendar.data('bsCalendar').loading);
        $calendar.bsCalendar('refresh');
        await loaded;
    });

    QUnit.test('malformed rows do not prevent valid appointments from rendering', async function (assert) {
        const loaded = onLoad();
        const valid = {...appointment('Valid'), icon: 'bi bi-clock "annotation"'};
        $calendar.bsCalendar({
            startDate: '2026-06-15',
            url: () => Promise.resolve([null, {title: 'Incomplete'}, valid])
        });
        const appointments = await loaded;
        assert.deepEqual(appointments.map(item => item.id), ['Valid']);
        assert.strictEqual($calendar.find('[data-appointment] i').attr('class'), 'bi bi-clock "annotation" me-1');
        $calendar.bsCalendar('editAppointment', {id: 'Valid', end: 'invalid'});
        $calendar.bsCalendar('addAppointment', {id: 'Broken', title: 'Broken'});
        await nextTurn();
        assert.deepEqual($calendar.data('bsCalendar').appointments.map(item => item.id), ['Valid']);
    });

    QUnit.test('local changes made during initialization remain visible after loading', async function (assert) {
        const loaded = onLoad();
        $calendar.bsCalendar({startDate: '2026-06-15'});
        $calendar.bsCalendar('addAppointment', appointment('First local appointment'));
        $calendar.bsCalendar('addAppointment', appointment('Second local appointment'));
        $calendar.bsCalendar('editAppointment', {id: 'First local appointment', title: 'Updated appointment'});
        await loaded;
        assert.true($calendar.text().includes('Updated appointment'));
        assert.true($calendar.text().includes('Second local appointment'));
        assert.false($calendar.text().includes('First local appointment'));
    });

    QUnit.test('holiday requests follow navigation and ignore stale results and errors', async function (assert) {
        const holidays = deferredSource();
        const loaded = onLoad();
        $calendar.bsCalendar({
            startDate: '2026-06-15',
            startView: 'day',
            holidays: holidays.load
        });
        await loaded;
        await nextTurn();

        $calendar.bsCalendar('setDate', '2026-06-16');
        await nextTurn();
        assert.deepEqual(holidays.requests.map(request => request.params), ['2026-06-15', '2026-06-16']);
        if (holidays.requests.length !== 2) {
            holidays.requests[0].resolve([]);
            return;
        }

        const current = {startDate: '2026-06-16', endDate: '2026-06-16', title: 'Current holiday'};
        holidays.requests[1].resolve([current]);
        await nextTurn();
        holidays.requests[0].resolve([{startDate: '2026-06-15', endDate: '2026-06-15', title: 'Old holiday'}]);
        await nextTurn();
        assert.deepEqual($calendar.data('bsCalendar').holidays, [current]);

        $calendar.bsCalendar('setDate', '2026-06-17');
        await nextTurn();
        $calendar.bsCalendar('destroy');
        holidays.requests[2].reject(new Error('Outdated holiday request failed'));
        await nextTurn();
        assert.strictEqual($calendar.data('bsCalendar'), undefined);
    });

    QUnit.test('another calendar keeps its document drag handling after destroy', async function (assert) {
        const $other = $('<div>').appendTo('body').css({position: 'fixed', inset: '0', zIndex: 10000});
        assert.timeout(4000);
        try {
            $calendar.bsCalendar();
            const loaded = onLoad($other);
            const first = {...appointment('Drag me'), calendarId: 'first'};
            const second = {...appointment('Other appointment'), calendarId: 'second'};
            let proposed;
            $other.bsCalendar({
                startDate: '2026-06-15',
                startView: 'timeline',
                timelineGroupBy: 'calendarId',
                draggable: true,
                hourSlots: {start: 8, end: 14},
                url: () => Promise.resolve([first, second]),
                onEdit(selected, extras, dragExtras) {
                    proposed = {selected, dragExtras};
                }
            });
            await loaded;
            await nextTurn();
            $calendar.bsCalendar('destroy');

            const findAppointment = item => $other.find('[data-appointment]').filter(function () {
                return $(this).data('appointment').id === item.id;
            });
            const $item = findAppointment(first);
            const $destination = findAppointment(second).closest('[data-timeline-track]');
            const from = $item[0].getBoundingClientRect();
            const to = $destination[0].getBoundingClientRect();
            const target = {clientX: to.left + to.width * 0.72, clientY: to.top + to.height / 2};
            $item[0].dispatchEvent(new MouseEvent('mousedown', {
                bubbles: true, clientX: from.left + from.width / 2, clientY: from.top + from.height / 2
            }));
            // The test runner may use a viewport narrower than a timeline track.
            // Supply the hit-test result while exercising the real document handlers.
            const originalHitTest = document.elementFromPoint;
            try {
                document.elementFromPoint = () => $destination[0];
                document.dispatchEvent(new MouseEvent('mousemove', {bubbles: true, ...target}));
                document.dispatchEvent(new MouseEvent('mouseup', {bubbles: true, ...target}));
            } finally {
                document.elementFromPoint = originalHitTest;
            }

            assert.strictEqual(proposed?.selected.id, first.id, 'drag emits an edit for the selected appointment');
            assert.true($item.closest('[data-timeline-track]').is($destination), 'appointment preview moved to the second row');
            assert.true(proposed?.dragExtras.start.time > '11:00', 'drop proposes a later time');
        } finally {
            $other.bsCalendar('destroy').remove();
        }
    });
});
