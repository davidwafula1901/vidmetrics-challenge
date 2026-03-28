# YouTube Competitor Analyzer

## Overview
This web application allows users to paste a YouTube channel URL and instantly view key video performance metrics. It is designed to give quick insights into a channel's content, engagement, and trending videos.

The app is fully responsive and provides an intuitive interface suitable for client demos or early analytics workflows.

**Live Demo:** [YouTube Competitor Analyzer](https://you-tube-competitor-analyzer--fd0219383.replit.app)

---

## Features
- Input a YouTube channel URL to fetch video data
- List of videos with key metrics:
  - Views
  - Likes
  - Comments
  - Publish Date
- Sorting and filtering by metrics and date
- Mobile-responsive design
- Trending indicators for top-performing videos

**Planned Enhancements:**
- Interactive charts for video performance trends
- Export data (CSV)
- Multi-channel comparison

---

## Tech Stack
- **Frontend:** React, Tailwind CSS
- **Backend:** Express.js
- **API:** YouTube Data API
- **Deployment:** Replit (live demo)  
*(Production-ready deployment could be moved to Render or similar platform)*

---

## Project Structure
```text
/project
├─ /client        # React frontend
│   ├─ /src
│   │   ├─ components/
│   │   ├─ pages/
│   │   └─ utils/
│   └─ package.json
├─ /server        # Express backend
│   ├─ app.ts
│   └─ package.json
├─ package.json   # Root package.json with build & start scripts
└─ README.md
