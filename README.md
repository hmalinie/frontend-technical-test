# Leboncoin messaging

## Features

- List conversations, with the interlocutor and the date of the last message
- Open a conversation, kept in the URL so it survives a refresh
- Read its messages, scrolled to the latest one
- Send a message (`Enter` to send, `Shift+Enter` for a new line)
- Start a conversation by picking a user, or reopen the existing one
- Delete a conversation, after confirmation
- Switch the logged user from the header to see both sides of a conversation (demo purpose, kept in the URL)
- Loading, error (with retry link) and empty states
- Desktop: list and conversation side by side. Mobile: one screen at a time
- Keyboard navigation and screen reader support

## Setup

Tested with Node.js 22.14.0.

```bash
nvm use
npm install
```

Start the mock API on [http://localhost:3005](http://localhost:3005):

```bash
npm run start-server
```

In another terminal, start the app on [http://localhost:3000](http://localhost:3000):

```bash
npm run dev
```

### Checks

```bash
npm test
npm run lint
npm run format
```

## Technical choices

### Stack

I kept the provided stack (Next.js pages router, TypeScript, Jest) and only added:

- Sass for SCSS modules
- Prettier
- `lucide-react` for icons

No UI library since the interface is small enough to be styled by hand.

Hooks, utils and components are unit tested with Jest and Testing Library.

### Architecture

The code is split into three layers:

- `services/`: one function per API endpoint, built on a small `fetch` wrapper (`utils/api.ts`) that throws on HTTP errors.
- `hooks/`: custom hooks to implement data fetching and mutations (e.g. `useMessages`) and reusable behaviors (e.g. `useFocusTrap`).
- `components/`: UI components. `Messaging` is the top component: it loads the conversations, keeps the selected one in the URL and displays the list next to the selected conversation.

Each component lives in its own folder with its styles and tests.

### Data fetching

I'm new to React, so I chose to build data fetching with React's basic building blocks (`useState`, `useEffect`) rather than adding a library. On a real project, I would probably have used a library like TanStack Query, which handles caching, retries and race conditions out of the box. My hooks return the same kind of values (`data`, `isLoading`, `error`, `refetch`), so switching to it shouldn't be too difficult.

- Responses arriving after the component moved on (another conversation selected, unmount) are ignored.
- The loader is only shown on the first load: a refetch keeps the current data on screen.
- Messages are cached per conversation: reopening a conversation shows it instantly, then updates it.
- Users are loaded once, then shared between the header and the user list.
- Errors are caught everywhere: the UI shows a retry link, empty input is rejected, and a message can't be sent twice.
- I modified the mock server middleware (`src/server/middleware/conversations.js`) so that `DELETE /conversation/:id` works and `POST /conversations/:id` creates a complete conversation. I also added a few users to `db.json`.

## Accessibility

After a few attempts, I decided to handle the open conversation like a modal dialog: the focus moves into it when it opens, stays inside it, and goes back to the list when it closes. This way, keyboard users never have to tab through the whole conversation list to reach the message field.

### Keyboard

- The whole app can be used with the keyboard: every action is a native `button`, with a visible focus outline.
- In the conversation and user lists, `↑` and `↓` move to the previous or next item, as a shortcut to `Tab`.
- Opening a conversation moves the focus to its close button, so the message field is only two `Tab` away, even with a long list.
- While a conversation is open, the focus stays inside it, and `Escape` closes it.
- Closing a conversation brings the focus back to it in the list.
- Modals follow the same rules: the focus moves into them, stays inside, `Escape` closes them, and the focus goes back to where it was. After a deletion, it moves to the next conversation.

### Screen readers

- The list is a `nav` landmark and the open conversation a `section` named after the interlocutor, so screen reader users can jump between them.
- Modals use `role="dialog"` with `aria-modal`, and are named after their title.
- Icon-only buttons have an `aria-label`, and errors use `role="alert"` so they are announced.
- The selected conversation is marked with `aria-current`.

### Visual

- Colors have enough contrast.
- Icon buttons are wide enough to be easily clicked.

## What could be improved

- Better handling of server crashes, e.g. automatic retries
- Optimistic updates: sending a message, or creating or deleting a conversation, currently reloads the whole list. The local data should be updated first, then synced with the server, with a "Sending…" status and a rollback on error
- Real-time updates of the conversations and messages with a WebSocket server: the interlocutor's new messages currently only appear after a refresh or a reopen
- Lazy loading of the conversations and messages: load the latest ones first, then the older ones when scrolling
- Search in conversations and/or messages
- End-to-end tests
- Storybook to document the components and their states

## Use of AI

I used Claude Code as a pair programmer, especially to learn React patterns. I made the architecture, design and UX decisions, reviewed and approved every change on every file, wrote parts of the code myself and tested everything manually in the browser. I understand all of the code and can explain any part of it.
