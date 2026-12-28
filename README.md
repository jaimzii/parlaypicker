# Parlay Picker

> **What this is:** A web app where a group builds one parlay together, with the rules enforced in the database · **Created:** 2026-12-28 · **Status:** private portfolio extract

This is a copy prepared for a portfolio. It is disconnected from live systems, ships with blank config, and uses made-up player names with no photos.

## Problem

A group building one bet over chat ends up with duplicate legs, opposite legs, late picks and stale lines.

## Architecture

- Next.js and TypeScript, Supabase (Postgres, sign-in, row-level security)
- `supabase/migrations/`: core rules in Postgres, so the interface cannot route around them
- `src/lib/rules.ts`: no duplicate or opposite legs
- `src/lib/odds/`: lines looked up on the server through The Odds API, never taken from the browser
- `src/lib/live/`: a live board that grades legs from game scores
- `vercel.json`: scheduled jobs that need `CRON_SECRET`; no project is linked

## What it proves

Shipping a small multi-user product: roles, server-side price checks, rule enforcement, PIN lockout and unit tests.

## What it does not claim

- It does not place bets or move money.
- The combined price is the app's own math, not a sportsbook's same-game parlay price.
- Built for one private group, not as a public service.

## Status

Working app, last changed October 2026 in the original.

## Run locally

1. Create your own Supabase project and apply `supabase/migrations/` in order.
2. `npm install && cp .env.example .env.local`, then fill in your own project URL, keys and `ODDS_API_KEY`.
3. `npm test`, `npm run dev`.
