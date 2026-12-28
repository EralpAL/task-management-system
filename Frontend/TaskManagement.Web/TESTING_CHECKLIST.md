# Frontend test checklist

Use a development account and a running API with PostgreSQL. Check that the interface and system messages are in English throughout.

## Account and navigation

- [ ] Open a protected route while signed out and verify the sign-in redirect.
- [ ] Create an account and check the password mismatch message.
- [ ] Sign in, open Overview, Tasks, and Categories, then sign out.
- [ ] Check the logo, navigation links, theme switch, and mobile layout.
- [ ] Compare the overview totals and recent tasks with the task list.
- [ ] Test the empty state, quick actions, loading indicator, and retry button.

## Tasks

- [ ] Create, edit, and delete a task. Reload after each change.
- [ ] Check title and description searches, all status filters including Pending, priority filters, and sort order.
- [ ] Check the priority colors, status badges, category labels, and progress controls.
- [ ] Check overdue, due today, tomorrow, and upcoming dates.
- [ ] Move a task across the four Kanban columns. Confirm the new status after reloading.
- [ ] Check drag feedback, empty columns, and the message shown if saving fails.
- [ ] Check page numbers, first and last pages, previous and next buttons, page size, and total count.

## Attachments and comments

- [ ] Check drag and drop, file selection, upload progress, and removal.
- [ ] Check errors for unsupported types and oversized files.
- [ ] Add, edit, and delete comments. Check author names, avatars, and timestamps.

## Appearance and accessibility

- [ ] Switch between light and dark themes and reload to check the saved preference.
- [ ] Check contrast, keyboard focus, hover feedback, transitions, and loading animations.
- [ ] Check layouts on phones and desktops, including forms, navigation, and the task grid.
- [ ] Check touch feedback, dragging, scrolling, zoom, readable text, and accessible form labels.
- [ ] Aim for touch targets at least 44 pixels wide and tall.

## Reliability and performance

- [ ] Check network failures, form validation, and recovery after errors.
- [ ] Check whether filters and pagination persist when navigating back.
- [ ] Check lazy loading, smooth scrolling, and stable memory use.
- [ ] Test current Chrome, Firefox, Safari, and Edge releases.
- [ ] Record page load time, first paint, largest contentful paint, input responsiveness, and layout shifts.

## Bug reports

Include the browser version, device, steps to reproduce, expected behavior, actual behavior, and a screenshot when useful.
