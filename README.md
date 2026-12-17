# Mobi Social

A Facebook-style social media web app built with plain HTML, CSS and JavaScript. All data (accounts, posts, likes, comments, stories, chats, notifications) is stored in the browser's localStorage, so everything really works and persists — but only inside the same browser on the same computer. There is no server.

## How to run
1. Open `index.html` (login page).
2. Log in with a demo account: **sheru**, **ayan**, **haseeb** or **zain** — password `123456`.
3. Or click "Create new account" — sign up includes country, mobile number and a simulated 6-digit OTP code (shown on screen, since no SMS gateway exists in the browser).
4. You land on `app.html` — the main app with Home, Friends, Messenger, Notifications and Profile.

## Login rules
- Username works with or without `@` and in any letter case.
- Mobile number works as `03001234567`, `923001234567` or `+923001234567`.
- Your username is remembered for the next visit.

## Features
- Text, photo and video posts (uploads via file picker, max 2 MB because of localStorage limits)
- Likes, comments with replies, share and save post
- Stories that disappear after 24 hours
- Follow/unfollow, followers and friends list
- Explore page with search, trending hashtags and Photos/Videos filters
- Real chat between users, notifications for likes/comments/follows/shares
- Profile with cover, edit profile and mobile-confirmed badge

## Files
- `index.html` — login and signup
- `app.html` — main app shell
- `css/style.css` — Facebook-style design system
- `js/store.js` — data layer (localStorage) and seed data
- `js/auth.js` — login/signup/OTP logic
- `js/ui.js` — shared helpers (avatars, icons, toasts)
- `js/feed.js`, `js/explore.js`, `js/messages.js`, `js/profile.js` — views
- `js/app.js` — routing and navigation

Created by Muhammad Mubashir Ameen Sanjrani Baloch