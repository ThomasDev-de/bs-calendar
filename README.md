# bs-calendar

Add appointment scheduling and task tracking to your Bootstrap 5 app with a ready-to-use jQuery calendar.

**[Try the online demo](https://github.webcito.de/?plugin=bs-calendar)** · [Quick start](#quick-start) · [API reference](#api-reference) · [Changelog](changelog.md)

[![bs-calendar 3.2.0](https://img.shields.io/badge/version-3.2.0-blue)](changelog.md#version-320)
![Bootstrap 5](https://img.shields.io/badge/Bootstrap-5-blueviolet)
![jQuery 3](https://img.shields.io/badge/jQuery-3-orange)
[![MIT license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

- **Nine calendar views** for anything from a single day to a year at a glance, including a workweek, timeline, and agenda.
- **Drag and drop** to create, move, or resize appointments in supported views.
- **Recurring appointments and tasks** with completion toggles, priorities, and due dates.
- **Availability and duration rules** for bookable hours, blocked periods, and appointment lengths.
- **Your own data** via an API, with calendar filters and appointment search.
- **Custom presentation** with translated labels, local date formats, public holidays, and custom appointment templates.

![bs-calendar workweek view with colored appointments, calendar filters, and shaded unavailable hours](demo/img/readme-workweek.png)

## Quick Start

Save this as `calendar.html` and open it in your browser. The workweek opens on May 4, 2026 with a sample appointment on Tuesday. The example uses CDN assets and sample data in the page.

```html
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>My calendar</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.1/font/bootstrap-icons.min.css">
</head>
<body>
    <main class="container py-4">
        <div id="calendar"></div>
    </main>

    <script src="https://cdn.jsdelivr.net/npm/jquery@3.7.1/dist/jquery.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js"></script>
    <script src="https://cdn.jsdelivr.net/gh/ThomasDev-de/bs-calendar@v3.2.0/dist/bs-calendar.min.js"></script>
    <script>
        $('#calendar').bsCalendar({
            startDate: '2026-05-04',
            startView: 'workweek',
            views: ['workweek', 'month', 'agenda'],
            storeState: false,
            search: null,
            hourSlots: {start: 8, end: 17},
            url: () => Promise.resolve([
                {
                    id: 'kickoff',
                    title: 'Project kickoff',
                    start: '2026-05-05 10:00:00',
                    end: '2026-05-05 11:00:00',
                    color: 'primary'
                }
            ])
        });
    </script>
</body>
</html>
```

## Installation

The browser-ready bundle works with script tags. Load jQuery and the Bootstrap bundle before `bs-calendar.min.js`, as shown in the [quick start](#quick-start). Use the pinned CDN URL or serve `dist/bs-calendar.min.js` from your own app.

### Composer

```bash
composer require webcito/bs-calendar
```

Serve `vendor/webcito/bs-calendar/dist/bs-calendar.min.js` through your app's public asset directory and include it after jQuery and Bootstrap.

## Requirements

- jQuery 3.x
- Bootstrap 5.x CSS and JavaScript bundle
- Bootstrap Icons 1.x

The browser bundle works without a build step. Use bs-calendar 1.x for Bootstrap 4 projects.

## Run the Demo

Run these commands from the repository directory to serve the [demo source](demo/index.html).

```bash
composer install
php -S localhost:8000 router.php
```

Open [http://localhost:8000/](http://localhost:8000/). The demo loads extra UI components from a CDN and shows how to add, edit, and delete appointments with a modal and an in-memory data store.

## Connect Your Data

Set `url` to your appointment endpoint and choose the views your endpoint supports.

```javascript
$('#calendar').bsCalendar({
    url: '/api/appointments',
    views: ['workweek', 'month', 'agenda'],
    startView: 'workweek',
    search: null
});
```

These views send `fromDate` and `toDate` and expect a JSON array of appointments. Each appointment needs a `title`, `start`, and `end`. Give each record a stable `id` so your app can edit or delete it. Enable search or year view once your endpoint supports their [response formats](#remote-data-with-url).

Your app handles saving. Use the [add, edit, and delete events](#add-edit-and-delete-workflow) to open a form or call your API, then call `$('#calendar').bsCalendar('refresh')` to reload saved data.

## Calendar Views

| View | Option | What it shows |
| --- | --- | --- |
| Day | `day` | An hourly grid for one day |
| Four days | `4day` | Four consecutive days |
| Week | `week` | A seven-day grid |
| [Compact week](#compact-week-view) | `weekCompact` | A seven-day strip with an agenda for the selected day. Enable it explicitly in `views`. |
| [Workweek](#workweek-view) | `workweek` | Monday through Friday |
| Month | `month` | A full month grid with appointments |
| [Compact month](#compact-month-view) | `monthCompact` | A compact grid with a list for the selected day. Enable it explicitly in `views`. |
| Agenda | `agenda` | Appointments in a chronological list |
| [Timeline](#timeline-view) | `timeline` | A horizontal day view with optional grouping by calendar, location, or another appointment field |
| Year | `year` | A year at a glance with [daily counts](#remote-data-with-url) |

<details>
<summary>More calendar screenshots</summary>

**Timeline grouped by calendar**

![Horizontal day timeline with separate rows for client sessions and team time](demo/img/readme-timeline.png)

**Compact month with a selected-day agenda**

<img src="demo/img/readme-compact-month.png" alt="Compact month with appointment counts and the selected day's schedule" width="500">

</details>

## API Reference

- **Data and scheduling** · [Appointment data](#appointment-data), [recurrence](#recurring-appointments), [tasks](#task-fields), [remote data](#remote-data-with-url), [availability](#availability-rules), [duration rules](#appointment-duration-rules)
- **Configuration and events** · [Core concepts](#core-concepts), [options](#options), [click rounding](#click-to-add-time-rounding), [events and callbacks](#events-and-callbacks), [methods](#methods)
- **Rendering and localization** · [Formatters](#formatters), [extras](#extras-object), [colors](#colors), [icons](#icons), [holidays](#holidays), [translations](#localization-and-translations), [utilities](#utilities)

## Core Concepts

- `url` controls remote appointment loading. It can be `null`, a URL string, or a function returning a Promise.
- `calendars` defines sidebar filters. Normal views send active calendar IDs as `calendarIds` in remote requests. `monthCompact` and `weekCompact` send all configured calendar IDs.
- `add.bs.calendar`, `edit.bs.calendar`, and `delete.bs.calendar` are intent events. They tell your application what the user wants; they do
  not save anything.
- `addAppointment`, `editAppointment`, and `deleteAppointment` mutate only the currently loaded browser-side appointment list. Save changes to your
  backend first, then call `refresh` or apply the saved change locally.
- `refresh` reloads data from `url`.
- `render` re-renders already loaded data without calling `url`.
- `year` view uses summary objects (`date`, `total`, optional `content`), not full appointment objects.
- `monthCompact` shows a compact month grid and the selected day's appointments below it. It can be enabled alongside the regular `month` view.
- Recurring appointments are normal appointment objects with a `recurrence` object. They are expanded only for loaded appointment views.
- Tasks are normal appointment objects with a `task` object.

## Workweek View

The `workweek` view shows Monday through Friday, regardless of `startWeekOnSunday`. It is included in the default `views` list; if you
provide your own list, include `workweek` to keep it available. Navigation moves one workweek at a time, and remote appointment requests
cover Monday through Friday only.

```javascript
$('#calendar').bsCalendar({
    locale: 'en-GB',
    views: ['month', 'week', 'workweek'],
    startView: 'workweek'
});
```

The selected `startDate` determines which workweek is shown; the view aligns it to that week's Monday. The existing `week` view continues
to show all seven days, while `4day` continues to show four consecutive days.

## Compact Week View

Enable `weekCompact` in `views`. The seven-day strip follows `startWeekOnSunday`, and the agenda below it shows
appointments and holidays for the selected day. The header includes week navigation, a Today button, and a view
selector when multiple views are enabled. The agenda shares the compact month layout, including the selected date
and the empty state. With `showAddButton` enabled, the agenda's add button starts an appointment on the selected day.

```javascript
$('#calendar').bsCalendar({
    locale: 'de-DE',
    views: ['weekCompact', 'monthCompact'],
    startView: 'weekCompact',
    startWeekOnSunday: false
});
```

Remote requests send `view: 'week'`, the seven visible dates as the inclusive `fromDate` and `toDate` range, and
all configured calendar IDs. Use `formatter.weekCompact(appointment, extras)` to customize rows.
`extras.weekCompact` contains the selected `date` and its `displayDate` segment. Use `translations.weekCompact`
for the view label and `translations.searchNoResult` for the shared empty-state message.

## Compact Month View

Enable `monthCompact` in `views` to offer a compact month grid with a selected-day agenda. It has its own month navigation and omits the
standard toolbar and sidebar. When multiple views are enabled, its compact header includes a view selector so users can switch back to
the regular calendar views, plus an icon-only Today button. When `showAddButton` is enabled, the selected-day agenda header also has an
add button that starts an appointment on that date. `monthCompact` is opt-in and is not added to the default `views` list.

```javascript
$('#calendar').bsCalendar({
    locale: 'de-DE',
    views: ['month', 'monthCompact'],
    startView: 'monthCompact',
    holidays: {
        country: 'DE',
        federalState: 'BE'
    },
    formatter: {
        monthCompact(appointment, extras) {
            const times = extras.monthCompact.displayDate.times;
            const time = appointment.allDay ? 'Ganztägig' : `${times.start}–${times.end}`;
            return `<strong>${time}</strong> ${appointment.title}`;
        }
    }
});
```

The selected date starts at `startDate` (today by default). Clicking a day updates the agenda without leaving `monthCompact`. Day cells
show appointment counts; recurring occurrences and multi-day appointments count on every day they cover. Holidays use the existing
`holidays` setting, mute the matching day number and show their names on hover; holidays for the selected day are listed below.
`formatter.monthCompact` customizes appointment rows; `formatter.holiday` continues to customize holiday labels.

The view requests the same expanded month date range as `month`, including the leading and trailing days shown in the grid. Remote
requests keep `view: 'month'` for compatibility with existing month data endpoints.

## Appointment Data

For `day`, `timeline`, `4day`, `week`, `weekCompact`, `workweek`, `month`, `monthCompact`, `agenda`, and search results, appointments use this shape:

```json
{
  "id": 123,
  "title": "Project Kickoff",
  "start": "2026-05-08 10:00:00",
  "end": "2026-05-08 11:00:00",
  "allDay": false,
  "calendarId": "work",
  "description": "Discuss goals and next steps.",
  "color": "primary",
  "icon": "bi bi-briefcase",
  "link": "https://example.com",
  "location": "Room 5A",
  "editable": true,
  "deleteable": true,
  "overlap": false,
  "recurrence": {
    "frequency": "weekly",
    "interval": 1,
    "until": "2026-12-31",
    "daysOfWeek": [5]
  },
  "task": {
    "checked": false,
    "priority": "high",
    "due": "2026-05-08 09:30:00"
  }
}
```

Required fields:

| Field   | Type     | Description                                                                                                             |
|---------|----------|-------------------------------------------------------------------------------------------------------------------------|
| `title` | `string` | Appointment title.                                                                                                      |
| `start` | `string` | Start date/time in `YYYY-MM-DD HH:mm:ss`, `YYYY-MM-DD`, or another local date-time format accepted by `parseDateInput`. |
| `end`   | `string` | End date/time in `YYYY-MM-DD HH:mm:ss`, `YYYY-MM-DD`, or another local date-time format accepted by `parseDateInput`.   |

Optional fields:

| Field         | Type                             | Default                  | Description                                                                                                                                        |
|---------------|----------------------------------|--------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| `id`          | `string` or `number`             | generated when missing   | Required for later `editAppointment` and `deleteAppointment` calls. Missing IDs are generated with `crypto.randomUUID()` when available.           |
| `allDay`      | `boolean`                        | `false`                  | Treat the appointment as an all-day item.                                                                                                          |
| `calendarId`  | `string` or `number`             | none                     | Useful for server-side or custom filtering by calendar.                                                                                            |
| `description` | `string`                         | none                     | Rendered by the default info window formatter as HTML.                                                                                             |
| `color`       | `string`                         | `mainColor`              | Bootstrap color, CSS color, CSS variable, or class combination.                                                                                    |
| `icon`        | `string`                         | appointment/all-day icon | Bootstrap icon class for this appointment. Task state icons override this for task rendering.                                                      |
| `link`        | `string` or `object`             | none                     | Rendered by the default info window formatter.                                                                                                     |
| `location`    | `string`, `array`, or `null`     | none                     | Rendered by the default info window formatter. Arrays are joined with `<br>`.                                                                      |
| `editable`    | `boolean`, `string`, or `number` | `true`                   | Controls whether the info window shows edit/duplicate controls. Boolean-like strings such as `"false"`, `"0"`, and `"no"` are treated as false.    |
| `deleteable`  | `boolean`                        | `true`                   | Controls whether the info window shows a delete button.                                                                                            |
| `overlap`     | `boolean`, `string`, or `number` | `false`                  | Day/week/workweek/4day view only. Boolean-like `true`, `"true"`, `"1"`, or `"yes"` renders this appointment full-width and stacked instead of side-by-side. |
| `recurrence`  | `object` or `null`               | none                     | Expands one source appointment into visible occurrences. See [Recurring appointments](#recurring-appointments).                                    |
| `task`        | `object` or `null`               | none                     | If provided, the appointment is treated as a task. See [Task fields](#task-fields).                                                                |

Reserved field:

| Field    | Description                                                                                      |
|----------|--------------------------------------------------------------------------------------------------|
| `extras` | Internal render context generated by bs-calendar. Do not send or persist it as appointment data. |

All-day appointments:

```json
{
  "title": "Conference",
  "start": "2026-05-08",
  "end": "2026-05-09",
  "allDay": true
}
```

The plugin normalizes all-day start/end values to full-day boundaries internally.

Link object:

```json
{
  "href": "https://example.com",
  "text": "Open details",
  "target": "_blank",
  "rel": "noopener noreferrer",
  "disabled": false,
  "html": "<strong>Open</strong>",
  "color": "primary"
}
```

Link object fields:

| Field      | Type      | Default                 | Description                               |
|------------|-----------|-------------------------|-------------------------------------------|
| `href`     | `string`  | none                    | Link URL. Empty links are not rendered.   |
| `text`     | `string`  | `href`                  | Link text when `html` is not provided.    |
| `target`   | `string`  | `"_blank"`              | Link target.                              |
| `rel`      | `string`  | `"noopener noreferrer"` | Link `rel` attribute.                     |
| `disabled` | `boolean` | `false`                 | If true, no link is rendered.             |
| `html`     | `string`  | none                    | Raw HTML content for the link body.       |
| `color`    | `string`  | `"primary"`             | Color used by the default link formatter. |

### Recurring Appointments

Recurring appointments are stored as one source appointment with a `recurrence` object. bs-calendar expands that source appointment into
renderable occurrences for the currently loaded date range. Your database can therefore keep one master record instead of one row per date.
In normal appointment views the source appointment itself is not rendered in addition to its occurrences.

Core model:

| Term              | Meaning                                                                                                         |
|-------------------|-----------------------------------------------------------------------------------------------------------------|
| Source appointment | The appointment object returned by your backend or added with `addAppointment`. It owns the `recurrence` rule. |
| Occurrence         | A generated render item for one matching date. It keeps the source data and adds recurrence metadata.          |
| `recurringId`      | The source appointment ID on a generated occurrence.                                                           |

Minimal weekly example:

```json
{
  "id": "weekly-training",
  "title": "Weekly training",
  "start": "2026-06-01 18:00:00",
  "end": "2026-06-01 19:00:00",
  "recurrence": {
    "frequency": "weekly",
    "interval": 1,
    "until": "2026-12-31",
    "daysOfWeek": [1],
    "exceptions": ["2026-07-06"]
  }
}
```

Supported recurrence fields:

| Field        | Type            | Description                                                                                                         |
|--------------|-----------------|---------------------------------------------------------------------------------------------------------------------|
| `frequency`  | `string`        | `daily`, `weekly`, `monthly`, or `yearly`. Short aliases `day`, `week`, `month`, `year` and `freq` are accepted.    |
| `interval`   | `number`        | Repeat every n frequency units. Missing, invalid, or smaller-than-1 values are treated as `1`.                      |
| `until`      | `string`        | Optional inclusive end date. Alias `end` is accepted. Date-only values include the whole day.                       |
| `count`      | `number`        | Optional maximum number of series positions. Exceptions still skip their dates.                                     |
| `daysOfWeek` | `array<number>` | Weekdays for weekly recurrence or monthly rules with `weekOfMonth`, using `0` Sunday through `6` Saturday. Defaults to the start weekday. |
| `weekOfMonth` | `number`       | Monthly ordinal weekday position: `1` through `5`, or `-1` for the last matching weekday. Requires `daysOfWeek`.    |
| `exceptions` | `array<string>` | Date-only values to skip, e.g. `["2026-07-06"]`. Time parts are ignored and normalized to the local date.           |

Occurrence fields generated by bs-calendar:

| Field             | Example                         | Description                                                             |
|-------------------|---------------------------------|-------------------------------------------------------------------------|
| `id`              | `weekly-training__2026-06-08`   | Generated from the source ID and occurrence date.                       |
| `start`           | `2026-06-08 18:00:00`           | Occurrence start with the source time preserved.                        |
| `end`             | `2026-06-08 19:00:00`           | Occurrence end with the source duration preserved.                      |
| `recurringId`     | `weekly-training`               | Source appointment ID.                                                  |
| `recurrenceDate`  | `2026-06-08`                    | Local date represented by this occurrence.                              |
| `recurrenceIndex` | `1`                             | Zero-based index in the generated series positions.                     |
| `isOccurrence`    | `true`                          | Marks the item as a generated occurrence rather than the source record. |

`after-load.bs.calendar`, appointment formatters, and intent events receive the expanded occurrence objects. Use `appointment.recurringId` or
`extras.recurrence.recurringId` whenever you need to map an occurrence back to the source record.

Frequency behavior:

| Frequency | Behavior                                                                                                  |
|-----------|-----------------------------------------------------------------------------------------------------------|
| `daily`   | Matches every `interval` days from the source start date.                                                  |
| `weekly`  | Matches selected `daysOfWeek` in every `interval` weeks from the source start week.                        |
| `monthly` | Without `weekOfMonth`, matches the same day of month as the source start date. With `weekOfMonth`, matches the selected weekday position, e.g. the first Saturday. Months without that position are skipped. |
| `yearly`  | Matches the same month and day as the source start date.                                                   |

Multiple weekdays:

```json
{
  "id": "training",
  "title": "Training",
  "start": "2026-06-01 18:00:00",
  "end": "2026-06-01 19:00:00",
  "recurrence": {
    "frequency": "weekly",
    "daysOfWeek": [1, 3],
    "until": "2026-06-30"
  }
}
```

This creates Monday and Wednesday occurrences from `2026-06-01` onward.

For monthly weekday rules, `daysOfWeek` selects the weekday (`0` is Sunday through `6` for Saturday), and `weekOfMonth` selects which one:

- `1` means the first matching weekday in the month.
- `2` means the second matching weekday, and so on up to `5`.
- `-1` means the last matching weekday in the month.

First Saturday of each month:

```json
{
  "id": "monthly-maintenance",
  "title": "Monthly maintenance",
  "start": "2026-12-05 00:00:00",
  "end": "2026-12-06 00:00:00",
  "allDay": true,
  "recurrence": {
    "frequency": "monthly",
    "interval": 1,
    "daysOfWeek": [6],
    "weekOfMonth": 1
  }
}
```

Second Monday of each month:

```json
{
  "id": "monthly-review",
  "title": "Monthly review",
  "start": "2026-11-09 09:00:00",
  "end": "2026-11-09 10:00:00",
  "recurrence": {
    "frequency": "monthly",
    "daysOfWeek": [1],
    "weekOfMonth": 2
  }
}
```

Last Sunday of each month:

```json
{
  "id": "monthly-backup",
  "title": "Monthly backup",
  "start": "2026-11-29 00:00:00",
  "end": "2026-11-30 00:00:00",
  "allDay": true,
  "recurrence": {
    "frequency": "monthly",
    "daysOfWeek": [0],
    "weekOfMonth": -1
  }
}
```

Each recurring appointment still needs source `start` and `end` values. The source date anchors the series, and its duration is preserved for each occurrence.

Every second week with one skipped date:

```json
{
  "id": "team-sync",
  "title": "Team sync",
  "start": "2026-06-02 09:30:00",
  "end": "2026-06-02 10:00:00",
  "recurrence": {
    "frequency": "weekly",
    "interval": 2,
    "until": "2026-08-31",
    "exceptions": ["2026-07-14"]
  }
}
```

Client-side local API behavior:

```javascript
$('#calendar').on('edit.bs.calendar', function (event, appointment) {
    event.preventDefault();

    const sourceId = appointment.recurringId || appointment.id;

    $('#calendar').bsCalendar('editAppointment', {
        id: sourceId,
        title: 'Updated series title'
    });
});
```

`addAppointment`, `editAppointment`, and `deleteAppointment` work on the source appointment list. If you pass a generated occurrence object to
`editAppointment` or `deleteAppointment`, bs-calendar uses `recurringId` and updates/removes the source appointment. This first recurrence API
does not create per-occurrence overrides.

Formatter example:

```javascript
$('#calendar').bsCalendar({
    formatter: {
        month(appointment, extras) {
            const marker = extras.recurrence.isOccurrence ? '[recurring] ' : '';
            return `${marker}${appointment.title}`;
        }
    }
});
```

Remote data guidance:

- For `day`, `timeline`, `4day`, `week`, `weekCompact`, `workweek`, `month`, `monthCompact`, and `agenda`, your `url` receives `fromDate` and `toDate`. Return recurring source appointments that
  can have at least one occurrence in that range.
- `weekCompact` sends `view: 'week'` and requests the seven visible dates.
- `monthCompact` sends `view: 'month'` so existing month endpoints remain compatible.
- `workweek` sends `view: 'workweek'` and requests the Monday-to-Friday date range.
- `monthCompact` and `weekCompact` send all configured `calendarIds`, regardless of the active states of the normal calendar filters.
- Do not filter recurring source appointments only by `start` date. A weekly source from January can still produce a June occurrence.
- A practical server-side overlap check is: source `start <= toDate` and either no `until` or `until >= fromDate`. If you use `count`, your
  backend may need its own recurrence check for exact filtering.
- `year` view uses summary rows (`date`, `total`, optional `content`), so recurrence expansion is not applied there. Return already counted
  year summary data.
- Search is controlled by your `url` response. For broad search across a long-running series, return the matching source or concrete rows your
  application wants to show.

Current boundaries:

- Supported rules are intentionally simple: daily, weekly, monthly, yearly, interval, until/end, count, weekly days, and date exceptions.
- RRULE strings, timezone-specific recurrence sets, moved occurrences, and edited single occurrences are not supported yet.
- Occurrences inherit the source appointment fields. Store exceptions or future per-occurrence overrides in your own backend model.

### Task Fields

An appointment is treated as a task when it contains a truthy `task` object.

| Field      | Type               | Default    | Description                                                                                                                 |
|------------|--------------------|------------|-----------------------------------------------------------------------------------------------------------------------------|
| `checked`  | `boolean`          | `false`    | Whether the task is completed. Completed tasks render muted/struck through.                                                 |
| `priority` | `string`           | `"normal"` | Supported values are `"low"`, `"normal"`, and `"high"`. Missing, empty, or unsupported values are normalized to `"normal"`. |
| `due`      | `string` or `null` | `null`     | Optional due date/time. If it is in the past and the task is not checked, `task.isOverdue` is generated internally.         |

Task behavior:

- Task icons use `icons.task`, `icons.taskDone`, and `icons.taskOverdue`.
- Clicking a task icon toggles `task.checked` locally and fires `task-status-changed.bs.calendar`.
- The global task sidebar control is shown when `showTasks` is `true`.
- Task visibility state is sent to normal view and search requests as `showTasks`.
- `task.isOverdue` is internal render state. You may read it in callbacks, but you should not persist it as source data.

## Remote Data with `url`

`url` is the appointment data source. It accepts three value types:

| Value      | Behavior                                                                                                                                                             |
|------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `null`     | No remote appointment request is made. The current appointment list is cleared and `after-load.bs.calendar` fires with an empty array. Holidays can still be loaded. |
| `string`   | The plugin sends a jQuery AJAX `GET` request to that URL with `requestData` as query data. The response must match the view/search response contract below.          |
| `function` | The function is called as `url(requestData)` and must return a Promise/thenable resolving to the response data.                                                      |

String URL example:

```javascript
$('#calendar').bsCalendar({
    url: '/api/appointments'
});
```

Function URL example:

```javascript
$('#calendar').bsCalendar({
    async url(requestData) {
        const response = await fetch('/api/appointments?' + $.param(requestData));
        if (!response.ok) {
            throw new Error('Appointment request failed (' + response.status + ')');
        }
        return response.json();
    }
});
```

Request data in normal appointment views:

| View                           | Request fields                                           |
|--------------------------------|----------------------------------------------------------|
| `day`, `timeline`, `4day`, `week`, `weekCompact`, `workweek`, `month`, `monthCompact`, `agenda` | `fromDate`, `toDate`, `view`, `showTasks`, `calendarIds` |
| `year`                         | `year`, `view`, `showTasks`, `calendarIds`               |

Request data in search mode:

| Field         | Description                                                                                     |
|---------------|-------------------------------------------------------------------------------------------------|
| `search`      | Search string from the search input. Empty searches are skipped and return an empty local list. |
| `limit`       | Page size from `options.search.limit`.                                                          |
| `offset`      | Current search offset.                                                                          |
| `showTasks`   | Current task visibility state.                                                                  |
| `calendarIds` | Active calendar IDs, always an array.                                                           |

Normal response for `day`, `timeline`, `4day`, `week`, `weekCompact`, `workweek`, `month`, `monthCompact`, and `agenda`:

```json
[
  {
    "id": 1,
    "title": "Meeting",
    "start": "2026-05-08 10:00:00",
    "end": "2026-05-08 11:00:00",
    "color": "primary"
  }
]
```

Search response:

```json
{
  "rows": [
    {
      "id": 1,
      "title": "Meeting",
      "start": "2026-05-08 10:00:00",
      "end": "2026-05-08 11:00:00"
    }
  ],
  "total": 42
}
```

Year-view response:

```json
[
  {
    "date": "2026-05-08",
    "total": 3,
    "content": "3 appointments"
  }
]
```

Year summary fields:

| Field     | Type     | Required | Description                                                   |
|-----------|----------|----------|---------------------------------------------------------------|
| `date`    | `string` | Yes      | Day in `YYYY-MM-DD` format.                                   |
| `total`   | `number` | Yes      | Badge number shown in year view. Must be greater than `0`.    |
| `content` | `string` | No       | Popover body. HTML rendering is enabled. Defaults to `total`. |

Use `queryParams` to append custom request values:

```javascript
$('#calendar').bsCalendar({
    url: '/api/appointments',
    queryParams(requestData) {
        return {
            userId: $('#user').val(),
            showTasks: requestData.showTasks
        };
    }
});
```

`queryParams` receives the generated `requestData` and should return an object. The returned object is merged into requests for both
appointments and `availabilityRules`. Protected keys `fromDate`, `toDate`, `year`, and `view` cannot be overridden.

You can also change remote loading at runtime:

```javascript
$('#calendar').bsCalendar('refresh', {
    url: '/api/other-appointments',
    queryParams(requestData) {
        return {teamId: 5};
    }
});
```

## Add, Edit, and Delete Workflow

`add.bs.calendar`, `edit.bs.calendar`, and `delete.bs.calendar` are intent events. They let your app open a modal, confirm destructive
actions, validate input, save to a backend, and then update the calendar.

Callback options receive the same payloads:

| Event                | Callback                                  | Payload                                   |
|----------------------|-------------------------------------------|-------------------------------------------|
| `add.bs.calendar`    | `onAdd(data, dragExtras)`                 | Proposed start/end for a new appointment. |
| `edit.bs.calendar`   | `onEdit(appointment, extras, dragExtras)` | Current appointment plus render context.  |
| `delete.bs.calendar` | `onDelete(appointment, extras)`           | Appointment selected for deletion.        |

After a local mutation method has succeeded, the calendar fires completion events:

| Event                 | Callback                         | Payload                             |
|-----------------------|----------------------------------|-------------------------------------|
| `added.bs.calendar`   | `onAdded(appointment, extras)`   | Appointment that was added.         |
| `edited.bs.calendar`  | `onEdited(appointment, extras)`  | Appointment after the local update. |
| `deleted.bs.calendar` | `onDeleted(appointment, extras)` | Appointment that was removed.       |

When drag-create is used, `dragExtras` contains the proposed `start`, `end`, availability rule results, and appointment duration rule
availability. When drag-move or drag-resize is used, `appointment` still contains the original appointment and `dragExtras` contains the
proposed new range.

`availabilityRules` are checked before a proposed appointment is created or moved. Invalid click-create and invalid drop targets do not fire
`add.bs.calendar` or `edit.bs.calendar`. In day, week, workweek, 4-day, and timeline views, drag-create, drag-move, and drag-resize stop at
the nearest valid rule boundary.

The add button in the `monthCompact` and `weekCompact` agendas uses the selected date. If availability rules prevent an all-day appointment,
the button proposes an available time on that day. If no valid time is available, the button does not emit an add event.

For backend-backed calendars, save to your backend first and then either call `refresh` so the updated data is loaded from `url`, or call
`addAppointment`, `editAppointment`, or `deleteAppointment` for an immediate local update and ensure the backend returns the same data on
the next `refresh`.

When chaining local changes to the same appointment, wait for the corresponding completion event before starting the next change. For example, listen for `added.bs.calendar` before editing the new appointment.

## Options

All options can be passed during initialization:

```javascript
$('#calendar').bsCalendar({
    locale: 'de-DE',
    startView: 'week'
});
```

Options may also be supplied through jQuery `data-*` attributes. JavaScript options override data attributes. Some options can be changed
later with `updateOptions`.

| Option                        | Type                                          | Default                                                    | Description                                                                                                        |
|-------------------------------|-----------------------------------------------|------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| `showAbout`                   | `boolean`                                     | `true`                                                     | Shows the About dropdown.                                                                                          |
| `locale`                      | `string`                                      | `"en-GB"`                                                  | Locale for labels and date formatting. Underscores are normalized to hyphens.                                      |
| `title`                       | `string` or `null`                            | `null`                                                     | HTML/string title in the toolbar.                                                                                  |
| `startWeekOnSunday`           | `boolean`                                     | `true`                                                     | If `false`, the 7-day week view starts on Monday. The `workweek` view always shows Monday through Friday.           |
| `navigateOnWheel`             | `boolean`                                     | `true`                                                     | Enables mouse-wheel navigation over the calendar.                                                                  |
| `rounded`                     | `number`                                      | `5`                                                        | Bootstrap rounded level `0` to `5`. Invalid values fall back to `5`.                                               |
| `border`                      | `string`                                      | `"border border-0 rounded-0 shadow"`                       | Bootstrap classes used by bordered calendar UI elements.                                                           |
| `search`                      | `object` or `null`                            | `{limit: 10, offset: 0}`                                   | Search config. Set `null` to disable search UI.                                                                    |
| `search.limit`                | `number`                                      | `10`                                                       | Number of search results per page.                                                                                 |
| `search.offset`               | `number`                                      | `0`                                                        | Initial search offset.                                                                                             |
| `startDate`                   | `Date` or `string`                            | `new Date()`                                               | Initial reference date. String values are parsed during initialization.                                            |
| `startView`                   | `string`                                      | `"month"`                                                  | Initial view. Allowed values: `day`, `timeline`, `4day`, `week`, `weekCompact`, `workweek`, `month`, `monthCompact`, `agenda`, `year`. Must be enabled in `views`. |
| `mainColor`                   | `string`                                      | `"primary"`                                                | Default color used by highlights, controls, and appointments.                                                      |
| `views`                       | `array` or comma-separated `string`           | `["year", "month", "agenda", "week", "workweek", "4day", "day", "timeline"]` | Enabled views. Invalid entries are removed; duplicates are removed; empty result falls back to all possible views. |
| `holidays`                    | `object` or `null`                            | `null`                                                     | OpenHolidays configuration. See [Holidays](#holidays).                                                             |
| `showAddButton`               | `boolean`                                     | `true`                                                     | Shows the toolbar add button and the selected-day add buttons in `monthCompact` and `weekCompact`.                                    |
| `draggable`                   | `boolean`                                     | `false`                                                    | Enables drag-create in day/timeline/week/workweek/4day view, drag-move in day/timeline/week/workweek/4day/month view, and drag-resize from timed appointment edges in day/timeline/week/workweek/4day view. Touch locks native scrolling while a drag gesture is pending or active. |
| `draggableSnapMinutes`        | `number`                                      | `5`                                                        | Snap interval in minutes for drag-create/move/resize in day/timeline/week/workweek/4day view. Minimum is `1`.                        |
| `clickSnapMode`               | `string`                                      | `'nearest'`                                                | Rounds pointer clicks for click-to-add in day/week/workweek/4day/timeline views to a 15-minute boundary: `'nearest'`, `'previous'` (round down), or `'next'` (round up). Exact quarter-hour boundaries stay unchanged. |
| `timelineGroupBy`             | `string` or `null`                            | `null`                                                     | Appointment attribute used to split the day timeline into rows. `null` keeps one shared track; missing values use the localized unassigned row. Use `'calendarId'` or the `'calendars'` alias to group by configured calendar titles. |
| `translations`                | `object`                                      | `{search, searchNoResult}` merged with locale translations | Custom UI translations. See [Localization and Translations](#localization-and-translations).                       |
| `icons`                       | `object`                                      | see [Icons](#icons)                                        | Bootstrap icon classes.                                                                                            |
| `url`                         | `null`, `string`, or `function`               | `null`                                                     | Appointment data source. See [Remote Data with `url`](#remote-data-with-url).                                      |
| `queryParams`                 | `function` or `null`                          | `null`                                                     | Adds custom request params before loading appointments and remote availability rules.                              |
| `availabilityRules`           | `array`, `object`, `string`, `function`, or `null` | `null`                                                | Static rules, a URL returning rules, or a function returning rules. See [Availability Rules](#availability-rules). |
| `topbarAddons`                | selector, element, jQuery object, or `null`   | `null`                                                     | Element(s) inserted after the top toolbar.                                                                         |
| `sidebarAddons`               | selector, element, jQuery object, or `null`   | `null`                                                     | Element(s) appended to the sidebar.                                                                                |
| `formatter`                   | `object`                                      | see [Formatters](#formatters)                              | Custom render functions.                                                                                           |
| `hourSlots`                   | `object`                                      | `{height: 30, start: 0, end: 24, timeLabelIntervalMinutes: null}` | Day/week/workweek/4day hour grid display configuration.                                                            |
| `hourSlots.height`            | `number`                                      | `30`                                                       | Height in pixels for one hour. Minimum normalized value is `1`.                                                    |
| `hourSlots.start`             | `number` or `string`                          | `0`                                                        | First visible hour. Normalized to `0` to `23`. Supports decimals and `HH:mm` strings.                               |
| `hourSlots.end`               | `number` or `string`                          | `24`                                                       | Last visible hour boundary. Normalized to `1` to `24` and kept greater than `start`. Supports decimals and `HH:mm` strings. |
| `hourSlots.timeLabelIntervalMinutes` | `number` or `null`                    | `null`                                                     | Adds small time labels and dashed guide lines within each hour, e.g. `15` displays :15, :30, and :45. Label size grows with available spacing, up to 12 px. |
| `appointmentRules`            | `object`                                      | `{durationMinutes: null, durationStepMinutes: null, minDurationMinutes: null, maxDurationMinutes: null}` | Timed appointment duration rules for click-create, drag-create, drag-move, and drag-resize.                        |
| `appointmentRules.durationMinutes` | `number` or `null`                       | `null`                                                     | Exact required duration in minutes. If set, resize handles are hidden for timed appointments.                      |
| `appointmentRules.durationStepMinutes` | `number` or `null`                   | `null`                                                     | Allows only durations divisible by this value, e.g. `45` allows 45/90/135-minute appointments.                     |
| `appointmentRules.minDurationMinutes` | `number` or `null`                    | `null`                                                     | Minimum allowed timed appointment duration.                                                                         |
| `appointmentRules.maxDurationMinutes` | `number` or `null`                    | `null`                                                     | Maximum allowed timed appointment duration.                                                                         |
| `calendars`                   | `array` or `null`                             | `null`                                                     | Sidebar calendar filters.                                                                                          |
| `onAll`                       | `function`, function-name `string`, or `null` | `null`                                                     | Receives every event name and payload.                                                                             |
| `onInit`                      | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `init.bs.calendar`.                                                                                |
| `onAdd`                       | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `add.bs.calendar`.                                                                                 |
| `onAdded`                     | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `added.bs.calendar`.                                                                               |
| `onEdit`                      | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `edit.bs.calendar`.                                                                                |
| `onEdited`                    | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `edited.bs.calendar`.                                                                              |
| `onDuplicate`                 | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `duplicate.bs.calendar`.                                                                           |
| `onDelete`                    | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `delete.bs.calendar`.                                                                              |
| `onDeleted`                   | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `deleted.bs.calendar`.                                                                             |
| `onView`                      | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `view.bs.calendar`.                                                                                |
| `onBeforeLoad`                | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `before-load.bs.calendar`.                                                                         |
| `onAfterLoad`                 | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `after-load.bs.calendar`.                                                                          |
| `onTaskStatusChanged`         | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `task-status-changed.bs.calendar`.                                                                 |
| `onShowInfoWindow`            | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `show-info-window.bs.calendar`.                                                                    |
| `onHideInfoWindow`            | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `hide-info-window.bs.calendar`.                                                                    |
| `onNavigateForward`           | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `navigate-forward.bs.calendar`.                                                                    |
| `onNavigateBack`              | `function`, function-name `string`, or `null` | `null`                                                     | Same payload as `navigate-back.bs.calendar`.                                                                       |
| `storeState`                  | `boolean`                                     | `false`                                                    | Persists selected view, active calendars, and task visibility in `localStorage`.                                   |
| `showTasks`                   | `boolean`                                     | `true`                                                     | Enables task UI and the global task toggle in the sidebar.                                                         |
| `debug`                       | `boolean`                                     | `false`                                                    | Enables debug logging.                                                                                             |

For smaller sub-hour labels and dashed guides at 15-minute intervals, increase the hourly row height so the labels have room:

```javascript
$('#calendar').bsCalendar({
    hourSlots: {
        start: '07:00',
        end: '18:00',
        height: 80,
        timeLabelIntervalMinutes: 15
    }
});
```

### Click-to-add Time Rounding

Clicking a time slot or the timeline creates an appointment at the 15-minute boundary selected by `clickSnapMode`:

- `'nearest'` selects the closest quarter-hour boundary. This is the default.
- `'previous'` rounds down to the start of the quarter-hour interval under the pointer.
- `'next'` rounds up to the next quarter-hour boundary. A click exactly on a boundary keeps that time.

For example, clicking at `08:10` selects `08:15` with `'nearest'`, `08:00` with `'previous'`, and `08:15` with `'next'`.
The setting works vertically in day, week, workweek, and 4-day views, and horizontally in the timeline view.
It only affects click-to-add; dragging continues to use `draggableSnapMinutes`.

```javascript
$('#calendar').bsCalendar({
    clickSnapMode: 'previous'
});
```

### Availability Rules

`hourSlots` controls how the time grid looks. `availabilityRules` controls when appointments may be created or moved. A rule can cover a
specific date and time or repeat using the same `recurrence` format as recurring appointments.

Set `availabilityRules` to a static rule object or array, a URL, or a function. A URL must return a JSON array of rules. A function receives
the current `requestData` and can return an array or a promise for one. The plugin requests remote rules whenever it loads calendar data,
including after navigation, a view change, or `refresh`. It passes the same date range or year and view parameters used for appointments.
The plugin waits for both responses before normalizing and rendering the appointments.

Each rule needs `start`, `end`, and `mode`. Use date-time strings for timed ranges and date-only strings for full days. `id` and `color` are
optional. For all-day rules, set `allDay: true`; date-only start and end values also represent complete days.

```javascript
$('#calendar').bsCalendar({
    availabilityRules: [
        {
            id: 'one-time-block',
            start: '2026-12-08 08:00:00',
            end: '2026-12-08 11:00:00',
            mode: 'blocked'
        },
        {
            id: 'weekly-day-off',
            start: '2026-11-08',
            end: '2026-11-08',
            allDay: true,
            mode: 'blocked',
            recurrence: {
                frequency: 'weekly',
                interval: 1,
                until: '2026-12-31',
                daysOfWeek: [0, 1]
            }
        },
        {
            id: 'first-saturday-off',
            start: '2026-11-07',
            end: '2026-11-07',
            allDay: true,
            mode: 'blocked',
            recurrence: {
                frequency: 'monthly',
                interval: 1,
                daysOfWeek: [6],
                weekOfMonth: 1
            }
        }
    ]
});
```

The example blocks Tuesday, December 8 from 08:00 to 11:00, every Sunday and Monday through December 31, and the first Saturday of each
month. For a weekly rule, the source `start` and `end` dates anchor the recurring series; `daysOfWeek` uses `0` for Sunday through `6` for
Saturday. `weekOfMonth: 1` means the first matching weekday in a month.

Use a URL when the server supplies changing rules:

```javascript
$('#calendar').bsCalendar({
    url: '/api/appointments',
    availabilityRules: '/api/availability-rules'
});
```

The rules endpoint receives the same view parameters as the appointments endpoint and returns rules directly:

```json
[
  {
    "id": "lunch-break",
    "start": "2026-12-08 12:00:00",
    "end": "2026-12-08 13:00:00",
    "mode": "blocked"
  }
]
```

A function can load the same response, for example when the application needs to add an authentication header:

```javascript
$('#calendar').bsCalendar({
    url: '/api/appointments',
    availabilityRules(requestData) {
        const query = new URLSearchParams(requestData);
        return fetch('/api/availability-rules?' + query)
            .then(response => response.json());
    }
});
```

Supported modes:

- `blocked` prevents a proposed appointment from overlapping the rule. It takes priority over every other mode.
- `available` limits appointments to the matching available intervals on dates where an available rule applies. The proposed appointment
  must fit fully within the combined intervals. Time outside those intervals is shaded as blocked. Dates without a matching available rule are unaffected.
- `preferred` and `highlight` add visual information but do not block an appointment.

Availability rules validate new appointments and interactive moves/resizes. Appointments returned by the appointment source remain visible
even if they overlap a blocked time; the calendar does not filter existing data.

For example, this repeats a Monday-to-Friday working window every week. On those weekdays, a new appointment must fit between 09:00 and
17:00. Other dates without a matching `available` rule are unaffected.

```javascript
$('#calendar').bsCalendar({
    availabilityRules: {
        start: '2026-11-09 09:00:00',
        end: '2026-11-09 17:00:00',
        mode: 'available',
        recurrence: {
            frequency: 'weekly',
            interval: 1,
            daysOfWeek: [1, 2, 3, 4, 5]
        }
    }
});
```

You can replace the source while the calendar is open with `setAvailabilityRules` or `updateOptions`:

```javascript
$('#calendar').bsCalendar('setAvailabilityRules', [
    {start: '2026-12-24', end: '2026-12-26', allDay: true, mode: 'blocked'}
]);
```

Version 3 removes `hourSlots.rules` and `setHourSlotRules`. Move rules to the top-level `availabilityRules` option and replace
`startTime`/`endTime` with dated `start`/`end` values. For repeating rules, put `frequency` and `daysOfWeek` inside `recurrence`; keep
`start` and `end` at the rule's top level to anchor the series and define each occurrence's time. Rename the old `exclusive` mode to
`available`, and add an explicit `mode` to each rule. The old `extras.hourSlotRules` property is now `extras.availability`.

### Appointment Duration Rules

`appointmentRules` validates timed appointment durations during interactive creation, moving, and resizing. It is separate from
`availabilityRules`: `availabilityRules` describes when work is allowed, while `appointmentRules` describes how long a timed appointment may be.

Fixed 60-minute appointments:

```javascript
$('#calendar').bsCalendar({
    appointmentRules: {
        durationMinutes: 60
    }
});
```

With `durationMinutes`, click-create and drag-create propose exactly that duration. Resize handles are not rendered for timed appointments
because the duration is fixed.

45-minute coaching blocks:

```javascript
$('#calendar').bsCalendar({
    draggableSnapMinutes: 15,
    appointmentRules: {
        durationStepMinutes: 45,
        minDurationMinutes: 45
    }
});
```

This allows 45, 90, 135 minutes, and so on. `draggableSnapMinutes` still controls the pointer grid for start/end times; the duration rule
then snaps the appointment length to the nearest valid duration.

Flexible 30-minute blocks between 30 and 120 minutes:

```javascript
$('#calendar').bsCalendar({
    appointmentRules: {
        durationStepMinutes: 30,
        minDurationMinutes: 30,
        maxDurationMinutes: 120
    }
});
```

If `durationMinutes` is set, it wins over step/min/max rules. Otherwise, min/max are applied first and `durationStepMinutes` restricts the
result to valid multiples. Drag event payloads expose the validation result as `dragExtras.appointmentRules` with `canWork`,
`durationMinutes`, `rules`, and `violations`.

Calendar filters:

```javascript
$('#calendar').bsCalendar({
    calendars: [
        {id: 'personal', title: 'Personal', color: 'primary', active: true},
        {id: 'work', title: 'Work', color: 'danger', active: true}
    ]
});
```

Calendar fields:

| Field    | Type                 | Required | Default        | Description                                               |
|----------|----------------------|----------|----------------|-----------------------------------------------------------|
| `id`     | `string` or `number` | Yes      | none           | Sent in `calendarIds`. Entries without an ID are removed. |
| `title`  | `string`             | No       | `Calendar {i}` | Sidebar label.                                            |
| `color`  | `string`             | No       | `mainColor`    | Sidebar color, normalized with `getColors`.               |
| `active` | `boolean`            | No       | `true`         | Initial filter state.                                     |

### Translations

| Key                  | English default          | Description                               |
|----------------------|--------------------------|-------------------------------------------|
| `today`              | `"Today"`                | Text for the Today button.                |
| `day`                | `"Day"`                  | Label for the day view.                   |
| `4day`               | `"4 Days"`               | Label for the 4-day view.                 |
| `week`               | `"Week"`                 | Label for the week view.                  |
| `workweek`           | `"Workweek"`             | Label for the Monday-to-Friday view.      |
| `month`              | `"Month"`                | Label for the month view.                 |
| `monthCompact`       | `"Compact month"`        | Label for the compact month view.         |
| `weekCompact`        | `"Compact week"`         | Label for the compact week view.          |
| `year`               | `"Year"`                 | Label for the year view.                  |
| `agenda`             | `"Agenda"`               | Label for the agenda list view.           |
| `allDay`             | `"All day"`              | Label for all-day appointments.           |
| `search`             | `"Type and press Enter"` | Search placeholder.                       |
| `searchNoResult`     | `"No appointment found"` | Empty search message.                     |
| `tasks`              | `"Tasks"`                | Label for the task toggle and task badge. |
| `taskPriorityHigh`   | `"High"`                 | Label for high-priority task badge.       |
| `taskPriorityNormal` | `"Medium"`               | Label for normal-priority task badge.     |
| `taskPriorityLow`    | `"Low"`                  | Label for low-priority task badge.        |
| `duplicate`          | `"Duplicate"`            | Info-window duplicate action label.       |

### Icons

| Key                 | Default                        |
|---------------------|--------------------------------|
| `day`               | `"bi bi-calendar-day"`         |
| `timeline`          | `"bi bi-bar-chart-steps"`      |
| `4day`              | `"bi bi-calendar-range"`       |
| `week`              | `"bi bi-kanban"`               |
| `workweek`          | `"bi bi-calendar-week"`        |
| `month`             | `"bi bi-calendar-month"`       |
| `monthCompact`      | `"bi bi-calendar2-week"`       |
| `weekCompact`       | `"bi bi-calendar2-week"`       |
| `today`             | `"bi bi-calendar-check"`       |
| `year`              | `"bi bi-calendar4"`            |
| `agenda`            | `"bi bi-list-ul"`              |
| `about`             | `"bi bi-info-circle"`          |
| `add`               | `"bi bi-plus-lg"`              |
| `menu`              | `"bi bi-layout-sidebar-inset"` |
| `search`            | `"bi bi-search"`               |
| `prev`              | `"bi bi-chevron-left"`         |
| `next`              | `"bi bi-chevron-right"`        |
| `link`              | `"bi bi-box-arrow-up-right"`   |
| `appointment`       | `"bi bi-clock"`                |
| `appointmentAllDay` | `"bi bi-brightness-high"`      |
| `task`              | `"bi bi-circle"`               |
| `taskDone`          | `"bi bi-check2-circle"`        |
| `taskOverdue`       | `"bi bi-exclamation-circle"`   |

## Events and Callbacks

Events use the `.bs.calendar` namespace:

```javascript
$('#calendar').on('view.bs.calendar', function (event, view) {
    console.log(view);
});
```

Callback options receive the same payload as their matching event, without the jQuery event object. Callback options may be functions or
global function-name strings.

| Event                             | Callback option                           | jQuery handler payload                     | Description                                                                                 |
|-----------------------------------|-------------------------------------------|--------------------------------------------|---------------------------------------------------------------------------------------------|
| `all.bs.calendar`                 | `onAll(eventName, ...params)`             | `(event, eventName, ...params)`            | Fired before every specific event except `all` itself. `eventName` includes `.bs.calendar`. |
| `init.bs.calendar`                | `onInit()`                                | `(event)`                                  | Calendar initialized.                                                                       |
| `add.bs.calendar`                 | `onAdd(data, dragExtras)`                 | `(event, data, dragExtras)`                | Add intent from toolbar, day/hour click, date click, or drag-create.                        |
| `added.bs.calendar`               | `onAdded(appointment, extras)`            | `(event, appointment, extras)`             | Appointment added with `addAppointment`.                                                    |
| `edit.bs.calendar`                | `onEdit(appointment, extras, dragExtras)` | `(event, appointment, extras, dragExtras)` | Edit intent from info window or drag-move.                                                  |
| `edited.bs.calendar`              | `onEdited(appointment, extras)`           | `(event, appointment, extras)`             | Appointment updated with `editAppointment`.                                                 |
| `duplicate.bs.calendar`           | `onDuplicate(appointment, extras)`        | `(event, appointment, extras)`             | Duplicate action clicked in the info window.                                                |
| `delete.bs.calendar`              | `onDelete(appointment, extras)`           | `(event, appointment, extras)`             | Delete intent from info window.                                                             |
| `deleted.bs.calendar`             | `onDeleted(appointment, extras)`          | `(event, appointment, extras)`             | Appointment removed with `deleteAppointment`.                                               |
| `view.bs.calendar`                | `onView(view)`                            | `(event, view)`                            | View rendered or changed.                                                                   |
| `navigate-forward.bs.calendar`    | `onNavigateForward(view, from, to)`       | `(event, view, from, to)`                  | Forward navigation completed. `from` and `to` are `Date` objects.                           |
| `navigate-back.bs.calendar`       | `onNavigateBack(view, from, to)`          | `(event, view, from, to)`                  | Backward navigation completed. `from` and `to` are `Date` objects.                          |
| `show-info-window.bs.calendar`    | `onShowInfoWindow(appointment, extras)`   | `(event, appointment, extras)`             | Info window is about to be shown for a newly created info modal.                            |
| `hide-info-window.bs.calendar`    | `onHideInfoWindow()`                      | `(event)`                                  | Info window closed by outside click.                                                        |
| `before-load.bs.calendar`         | `onBeforeLoad(requestData)`               | `(event, requestData)`                     | Fired after `requestData` is built and before remote loading starts.                        |
| `after-load.bs.calendar`          | `onAfterLoad(appointments)`               | `(event, appointments)`                    | Fired after appointment data has been normalized and stored.                                |
| `task-status-changed.bs.calendar` | `onTaskStatusChanged(appointment)`        | `(event, appointment)`                     | A task checkbox icon was toggled locally.                                                   |

## Methods

Call methods with the jQuery plugin method syntax:

```javascript
$('#calendar').bsCalendar('refresh');
```

| Method                | Params                                                              | Description                                                                                                                                                               |
|-----------------------|---------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `refresh`             | optional `{url, view, queryParams}`                                 | Reloads and renders. Can update `settings.url`, switch to an enabled `view`, and replace `queryParams` before loading.                                                    |
| `render`              | none                                                                | Re-renders current loaded data without fetching.                                                                                                                          |
| `clear`               | none                                                                | Clears rendered appointments and local appointment data. Ignored in search mode.                                                                                          |
| `updateOptions`       | `object`                                                            | Deep-merges runtime options, normalizes settings, rebuilds affected UI, and fetches data.                                                                                 |
| `addAppointment`      | appointment object                                                  | Adds one local appointment, generates an ID if missing, normalizes it, renders, and fires `added.bs.calendar`. Ignored in search mode and year view.                      |
| `editAppointment`     | appointment object with `id`, or `{id, appointment}` / `{id, data}` | Deep-merges changes into the currently loaded appointment with the same ID, normalizes it, renders, and fires `edited.bs.calendar`. Ignored in search mode and year view. |
| `editApointment`      | same as `editAppointment`                                           | Backward-compatible misspelled alias.                                                                                                                                     |
| `deleteAppointment`   | appointment `id` or object with `id`                                | Deletes one currently loaded appointment by ID, renders, and fires `deleted.bs.calendar`. Ignored in search mode and year view.                                           |
| `destroy`             | none                                                                | Removes generated markup/events, aborts outstanding data requests, removes the info modal, and restores the original element state.                                       |
| `setDate`             | date string, `Date`, or `{date, view}`                              | Sets the visible reference date and optionally switches to an enabled view. Ignored in search mode.                                                                       |
| `setToday`            | optional view string                                                | Sets the reference date to today and optionally switches to an enabled view. Ignored in search mode.                                                                      |
| `setView`             | view string                                                         | Switches to an enabled view and reloads/renders. Ignored in search mode.                                                                                                  |
| `setAvailabilityRules` | `array`, `object`, `string`, `function`, or `null`                    | Replaces the availability rule source and reloads the current view.                                                                                                    |
| `setLocale`           | locale string                                                       | Normalizes the locale and applies it through `updateOptions`. Ignored in search mode.                                                                                     |

Examples:

```javascript
$('#calendar').bsCalendar('refresh', {url: '/api/appointments'});
$('#calendar').bsCalendar('render');
$('#calendar').bsCalendar('clear');
$('#calendar').bsCalendar('updateOptions', {locale: 'fr-FR'});
$('#calendar').bsCalendar('addAppointment', {title: 'Call', start: '2026-05-08 10:00:00', end: '2026-05-08 10:30:00'});
$('#calendar').bsCalendar('editAppointment', {id: 123, title: 'Updated'});
$('#calendar').bsCalendar('deleteAppointment', 123);
$('#calendar').bsCalendar('setDate', {date: '2026-05-08', view: 'day'});
$('#calendar').bsCalendar('setToday', 'week');
$('#calendar').bsCalendar('setView', 'month');
$('#calendar').bsCalendar('setAvailabilityRules', '/api/availability-rules');
$('#calendar').bsCalendar('setLocale', 'de-DE');
$('#calendar').bsCalendar('destroy');
```

There is no public `getAppointment` method. The plugin only stores the currently loaded view/search appointment slice, so ID lookup would
not be a reliable global data access API.

## Timeline View

The `timeline` view is a standalone horizontal timeline/Gantt view for one day. It is available as a normal calendar view and can be selected
through the view navigation or configured with `startView: 'timeline'`.

In timeline mode, all timed appointments share one horizontal track. Appointments that overlap in time are placed into additional lanes
within that track, so the track grows vertically as needed. With the default `timelineGroupBy: null`, the `location` field is not used
for grouping.
The lane layout is recalculated live while an appointment is moved.
Set `timelineGroupBy` to an appointment attribute such as `'location'` to render one timeline row per distinct value. Appointments without
that attribute or without a value are collected in one additional localized unassigned row. Array values are combined into one group key.
For configured calendars, use either `timelineGroupBy: 'calendarId'` or the `'calendars'` alias; the configured calendar titles are used as row labels.
When `draggable` is disabled, resize handles are hidden and move/resize interactions are unavailable. The view control and UTC offset stay
visible independently of the horizontal timeline scroll area.

Timeline appointments support click-to-add, drag-create, horizontal move, and horizontal resize when `draggable: true`. All of these
interactions use the existing `add.bs.calendar` and `edit.bs.calendar` events and respect `availabilityRules`, `appointmentRules`, and
`draggableSnapMinutes`.

## Formatters

Formatters customize appointment, search, holiday, info-window, and duration rendering.

```javascript
$('#calendar').bsCalendar({
    formatter: {
        day(appointment, extras) {
            return appointment.title;
        },
        timeline(appointment, extras) {
            return appointment.title;
        },
        week(appointment, extras) {
            return appointment.title;
        },
        allDay(appointment, extras, view) {
            return appointment.title;
        },
        month(appointment, extras) {
            return appointment.title;
        },
        monthCompact(appointment, extras) {
            const date = extras.monthCompact.date;
            const times = extras.monthCompact.displayDate.times;
            return `${date} ${times.start} ${appointment.title}`;
        },
        agenda(appointment, extras) {
            return appointment.title;
        },
        search(appointment, extras) {
            return appointment.title;
        },
        holiday(holiday, view) {
            return holiday.name?.[0]?.text || holiday.title;
        },
        window(appointment, extras) {
            return Promise.resolve(`<h3>${appointment.title}</h3>`);
        },
        duration(duration) {
            return `${duration.totalMinutes} min`;
        }
    }
});
```

Formatter signatures:

| Formatter  | Signature                     | Return                           |
|------------|-------------------------------|----------------------------------|
| `day`      | `(appointment, extras)`       | HTML/string                      |
| `timeline` | `(appointment, extras)`       | HTML/string                      |
| `week`     | `(appointment, extras)`       | HTML/string                      |
| `allDay`   | `(appointment, extras, view)` | HTML/string                      |
| `month`    | `(appointment, extras)`       | HTML/string                      |
| `monthCompact` | `(appointment, extras)`    | HTML/string                      |
| `weekCompact`  | `(appointment, extras)`    | HTML/string                      |
| `agenda`   | `(appointment, extras)`       | HTML/string                      |
| `search`   | `(appointment, extras)`       | HTML/string                      |
| `holiday`  | `(holiday, view)`             | HTML/string                      |
| `window`   | `(appointment, extras)`       | Promise resolving to HTML/string |
| `duration` | `(duration)`                  | string                           |

In month view, day cells automatically show a small expand button when their appointment list overflows. The expanded month-day overlay uses
`formatter.monthExpanded(appointment, extras)` so the compact `formatter.month` output can stay single-line.

For `monthCompact`, `extras.monthCompact` contains the selected `date` (`YYYY-MM-DD`) and its `displayDate` segment, including the
visible `times.start` and `times.end` values for that day.

## Extras Object

`extras` is generated for each appointment after loading/normalization.

| Field                       | Description                                                               |
|-----------------------------|---------------------------------------------------------------------------|
| `locale`                    | Locale used for formatting.                                               |
| `icon`                      | Appointment or task icon class used for rendering.                        |
| `colors.origin`             | Original color value.                                                     |
| `colors.backgroundColor`    | Computed background color.                                                |
| `colors.backgroundImage`    | Computed background image/gradient.                                       |
| `colors.color`              | Computed text color.                                                      |
| `colors.classList`          | Computed Bootstrap classes, if applicable.                                |
| `colors.hex`                | Computed hexadecimal color (`#rrggbb`) when resolvable, otherwise `null`. |
| `start.date`                | Start date in `YYYY-MM-DD`.                                               |
| `start.time`                | Start time in `HH:MM:SS`.                                                 |
| `end.date`                  | End date in `YYYY-MM-DD`.                                                 |
| `end.time`                  | End time in `HH:MM:SS`.                                                   |
| `duration.days`             | Full days.                                                                |
| `duration.hours`            | Remaining hours.                                                          |
| `duration.minutes`          | Remaining minutes.                                                        |
| `duration.seconds`          | Remaining seconds.                                                        |
| `duration.totalMinutes`     | Total minutes.                                                            |
| `duration.totalSeconds`     | Total seconds.                                                            |
| `duration.formatted`        | Formatter output from `formatter.duration`.                               |
| `availability`               | Result of checking the appointment range against the loaded `availabilityRules`. |
| `displayDates`              | Per-day display data used by month/week/day rendering.                    |
| `allDay`                    | Whether the appointment is all-day.                                       |
| `inADay`                    | Whether it stays within one calendar day.                                 |
| `isToday`                   | Whether the start date is today.                                          |
| `isNow`                     | Whether the current time is between start and end.                        |
| `recurrence`                | Recurrence metadata for source appointments and generated occurrences.    |

`extras.recurrence` contains:

| Field             | Description                                          |
|-------------------|------------------------------------------------------|
| `isRecurring`     | Whether this appointment has a recurrence rule.      |
| `isOccurrence`    | Whether this item is a generated occurrence.         |
| `recurringId`     | Source appointment ID for generated occurrences.     |
| `occurrenceId`    | Current rendered appointment ID.                     |
| `occurrenceDate`  | Date represented by this occurrence.                 |
| `occurrenceIndex` | Zero-based occurrence index when available.          |
| `frequency`       | Normalized frequency value.                          |
| `interval`        | Normalized interval value.                           |

`extras.availability` and drag `dragExtras.availability` contain:

| Field         | Description                                                                 |
|---------------|-----------------------------------------------------------------------------|
| `canWork`     | `false` when blocked, still loading, or outside matching available intervals. |
| `mode`        | Matching mode: `available`, `preferred`, `blocked`, `highlight`, or `null`.   |
| `reason`      | Why the range is allowed or blocked, such as `blocked` or `outsideAvailable`.  |
| `range`       | The matching availability rule, or `null` when no single rule applies.        |
| `inRange`     | Whether the appointment is fully contained in the matching rule.              |
| `isBlocked`   | Whether a blocked rule overlaps the appointment.                              |
| `isAvailable` | Whether an available rule fully covers the appointment.                       |
| `isPreferred` | Whether the appointment overlaps a preferred rule.                            |

`displayDates[]` entries contain:

| Field            | Description                                     |
|------------------|-------------------------------------------------|
| `date`           | Display date.                                   |
| `day`            | Weekday index.                                  |
| `times.start`    | Visible start time for that day.                |
| `times.end`      | Visible end time for that day.                  |
| `visibleInWeek`  | Whether this date is visible in week/workweek/4day view. |
| `visibleInMonth` | Whether this date is visible in month view.     |

Year-view summary objects get a smaller `extras` object with `colors`, `isToday`, and `isNow`.

## Colors

Supported color inputs:

- Bootstrap theme names or class combinations, e.g. `primary`, `danger opacity-75 gradient`
- Hex colors, e.g. `#ff5733`
- RGB/RGBA values
- CSS variables, e.g. `var(--bs-primary)`
- Named CSS colors, e.g. `steelblue`

Use the public color helper:

```javascript
const colors = $.bsCalendar.utils.getColors('#ff5733', 'primary');

// {
//   origin: '#ff5733',
//   backgroundColor: '#ff5733',
//   backgroundImage: 'none',
//   color: '#000000' or '#FFFFFF',
//   hex: '#ff5733'
// }
```

## Holidays

`holidays` uses the OpenHolidays API. If `country` or `language` is missing, bs-calendar derives it from `locale`.

```javascript
$('#calendar').bsCalendar({
    holidays: {
        country: 'DE',
        federalState: 'BE',
        language: 'DE'
    }
});
```

| Key            | Type               | Default         | Description                                           |
|----------------|--------------------|-----------------|-------------------------------------------------------|
| `country`      | `string` or `null` | locale country  | ISO 3166-1 alpha-2 country code.                      |
| `federalState` | `string` or `null` | `null`          | Subdivision/state code. Required for school holidays. |
| `language`     | `string` or `null` | locale language | ISO 639-1 language code.                              |

If `url` is `null`, holidays can still be loaded and rendered.

## Localization and Translations

The `locale` option has two responsibilities:

- It controls date/time formatting through `Intl.DateTimeFormat`.
- Its language part selects the built-in translation object. For example, `de-DE`, `de-AT`, and `de_CH` all use the `de` translations after
  locale normalization.

If no matching language exists, bs-calendar falls back to English.

### Built-In Languages

| Code | Language           |
|------|--------------------|
| `ar` | Arabic             |
| `he` | Hebrew             |
| `zh` | Chinese Simplified |
| `en` | English            |
| `de` | German             |
| `es` | Spanish            |
| `fr` | French             |
| `it` | Italian            |
| `pt` | Portuguese         |
| `nl` | Dutch              |
| `pl` | Polish             |
| `ru` | Russian            |
| `uk` | Ukrainian          |
| `tr` | Turkish            |
| `ja` | Japanese           |
| `ko` | Korean             |
| `hi` | Hindi              |
| `id` | Indonesian         |
| `vi` | Vietnamese         |
| `th` | Thai               |
| `cs` | Czech              |
| `sv` | Swedish            |
| `da` | Danish             |
| `no` | Norwegian          |
| `fi` | Finnish            |
| `ro` | Romanian           |
| `el` | Greek              |

### Translation Keys

All built-in translation objects currently use these keys:

| Key                  | English default          | Used for                                      |
|----------------------|--------------------------|-----------------------------------------------|
| `today`              | `"Today"`                | Today toolbar button.                         |
| `day`                | `"Day"`                  | Day view label.                               |
| `4day`               | `"4 Days"`               | 4-day view label.                             |
| `week`               | `"Week"`                 | 7-day week view label.                       |
| `workweek`           | `"Workweek"`             | Monday-to-Friday workweek view label.        |
| `month`              | `"Month"`                | Month view label.                             |
| `monthCompact`       | `"Compact month"`        | Compact month view label.                     |
| `weekCompact`        | `"Compact week"`         | Compact week view label.                      |
| `year`               | `"Year"`                 | Year view label.                              |
| `agenda`             | `"Agenda"`               | Agenda list view label.                       |
| `allDay`             | `"All day"`              | All-day appointment label.                     |
| `search`             | `"Type and press Enter"` | Search input placeholder.                     |
| `searchNoResult`     | `"No appointment found"` | Empty search result message.                  |
| `tasks`              | `"Tasks"`                | Task sidebar toggle and task badge label.     |
| `taskPriorityHigh`   | `"High"`                 | High-priority task badge.                     |
| `taskPriorityNormal` | `"Medium"`               | Normal-priority task badge.                   |
| `taskPriorityLow`    | `"Low"`                  | Low-priority task badge.                      |
| `duplicate`          | `"Duplicate"`            | Duplicate action in the info-window dropdown. |
| `timeline`           | `"Timeline"`             | Timeline view label.                          |
| `calendar`           | `"Calendar"`             | Accessible label for the calendar view toggle. |
| `timelineUnassigned` | `"Unassigned"`           | Row label used for appointments without a value for the configured timeline grouping attribute. |

### Selecting A Locale

```javascript
$('#calendar').bsCalendar({
    locale: 'de-DE'
});
```

Underscores are normalized, so `de_DE` is treated as `de-DE`.

### Overriding Strings Per Instance

You can override individual strings without redefining the whole language. Custom `translations` are merged with the selected built-in
language.

```javascript
$('#calendar').bsCalendar({
    locale: 'en-GB',
    translations: {
        today: 'Now',
        allDay: 'Full day',
        search: 'Find appointments...',
        taskPriorityNormal: 'Normal',
        duplicate: 'Copy'
    }
});
```

### Registering Or Replacing A Language

Use `$.bsCalendar.addTranslation(locale, translation)` before initialization. Only the language code before the hyphen is used as the
registry key. For example, `de-CH` registers or replaces `de`, not a separate Swiss-German variant.

```javascript
$.bsCalendar.addTranslation('eo', {
    today: 'Hodiau',
    day: 'Tago',
    '4day': '4 Tagoj',
    workweek: 'Laborsemajno',
    week: 'Semajno',
    month: 'Monato',
    year: 'Jaro',
    agenda: 'Agendo',
    allDay: 'Tuttaga',
    search: 'Tajpu kaj premu Enter',
    searchNoResult: 'Neniu rendevuo trovita',
    tasks: 'Taskoj',
    taskPriorityHigh: 'Alta',
    taskPriorityNormal: 'Normala',
    taskPriorityLow: 'Malalta',
    duplicate: 'Duobligi'
});

$('#calendar').bsCalendar({
    locale: 'eo'
});
```

For regional wording differences, keep the regional `locale` for date formatting and override strings per instance:

```javascript
$('#calendar').bsCalendar({
    locale: 'de-CH',
    translations: {
        allDay: 'Ganztägig',
        taskPriorityNormal: 'Normal',
        duplicate: 'Kopieren'
    }
});
```

### Reading Translations Programmatically

These helpers use the language key. If you pass a regional locale like `de-DE`, only `de` is used internally.

```javascript
const de = $.bsCalendar.getTranslations('de');
const today = $.bsCalendar.getTranslation('de', 'today');
const fallback = $.bsCalendar.getTranslation('xx', 'duplicate'); // English fallback
```

### Changing Locale At Runtime

Use `setLocale` when you only want to change the locale. Use `updateOptions` when you also want to override translation keys at the same
time.

```javascript
$('#calendar').bsCalendar('setLocale', 'es-ES');

$('#calendar').bsCalendar('updateOptions', {
    locale: 'fr-FR',
    translations: {
        duplicate: 'Copier'
    }
});
```

Runtime locale changes are ignored while the calendar is in search mode.

## Utilities

Global API:

```javascript
$.bsCalendar.version;
$.bsCalendar.about;
$.bsCalendar.possibleViews;
$.bsCalendar.setDefaults({locale: 'de-DE'});
$.bsCalendar.getDefaults();
$.bsCalendar.addTranslation('es', {today: 'Hoy'});
$.bsCalendar.getTranslations('de');
$.bsCalendar.getTranslation('de', 'today');
```

Appointment and date helpers:

```javascript
const hourNumber = $.bsCalendar.utils.parseTimeToDecimal('08:30'); // output -> 8.5
const appointments = $.bsCalendar.utils.convertIcsToAppointments(icsString);
const date = $.bsCalendar.utils.parseDateInput('2026-05-08 10:00:00');
const normalized = $.bsCalendar.utils.normalizeDateTime('2026-05-08 10:00');
const time = $.bsCalendar.utils.formatTime(date);
const dateString = $.bsCalendar.utils.formatDateToDateString(date);
const localizedDate = $.bsCalendar.utils.formatDateByLocale(date, 'de-DE');
const week = $.bsCalendar.utils.getCalendarWeek(date);
const weekdays = $.bsCalendar.utils.getShortWeekDayNames('de-DE', false);
const sameDay = $.bsCalendar.utils.datesAreEqual(new Date(), date);
const label = $.bsCalendar.utils.getAppointmentTimespanBeautify(extras, true);
```

Lower-level utility helpers:

```javascript
const computed = $.bsCalendar.utils.computeColor('primary');
const styles = $.bsCalendar.utils.getComputedStyles('danger opacity-75 gradient');
const direct = $.bsCalendar.utils.isDirectColorValid('#ff5733');
const resolved = $.bsCalendar.utils.resolveColor('steelblue');
const dark = $.bsCalendar.utils.isDarkColor('#000000');
const hex = $.bsCalendar.utils.toHex('rgb(255, 87, 51)');
const colors = $.bsCalendar.utils.getColors('primary', 'secondary');
const id = $.bsCalendar.utils.generateRandomString(8);
const localeParts = $.bsCalendar.utils.getLanguageAndCountry('de-DE');
const empty = $.bsCalendar.utils.isValueEmpty('');
const namedHex = $.bsCalendar.utils.colorNameToHex.steelblue;
```

OpenHolidays helpers:

```javascript
$.bsCalendar.utils.openHolidayApi.getCountries('DE');
$.bsCalendar.utils.openHolidayApi.getLanguages('DE');
$.bsCalendar.utils.openHolidayApi.getSubdivisions('DE', 'DE');
$.bsCalendar.utils.openHolidayApi.getSchoolHolidays('DE', 'BE', '2026-01-01', '2026-12-31');
$.bsCalendar.utils.openHolidayApi.getPublicHolidays('DE', 'BE', 'DE', '2026-01-01', '2026-12-31');
```

## Development

- [dist/bs-calendar.js](dist/bs-calendar.js) is the browser source. Regenerate [dist/bs-calendar.min.js](dist/bs-calendar.min.js) after changing it.
- Use the [local demo](#run-the-demo) to exercise views, appointment editing, and drag behavior.
- The [QUnit test page](test/index.html) uses the same Composer dependencies and loads QUnit from a CDN.

[Changelog](changelog.md) · [Report an issue](https://github.com/ThomasDev-de/bs-calendar/issues) · [MIT license](LICENSE)
