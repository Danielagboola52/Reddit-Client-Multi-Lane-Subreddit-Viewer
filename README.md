Reddit Client – Multi-Lane Subreddit Viewer

A browser-based Reddit client that allows users to view multiple subreddits simultaneously in customizable lanes. Each lane displays posts from a specific subreddit, making it easy to monitor different communities at once.

This project fetches data from Reddit’s JSON feed and dynamically renders posts including their title, author, and vote count in a responsive interface.

Project URL

This project was built as part of the roadmap.sh frontend projects.

Project Page:
https://roadmap.sh/projects/reddit-client

Live Demo

Add your deployed project link here:

https://danielagboola52.github.io/Reddit-Client-Multi-Lane-Subreddit-Viewer/
GitHub Repository
https://github.com/Danielagboola52/Reddit-Client-Multi-Lane-Subreddit-Viewer


Features

Add multiple subreddit lanes dynamically
Fetch posts from Reddit using the Reddit JSON API
Display post details:
Post title
Author
Vote count
Validate subreddit before adding a lane
Loading states while fetching data
Error handling for invalid subreddits or API failures
Remove subreddit lanes

Persistent lanes using Local Storage

Responsive layout for different screen sizes

How It Works

The application retrieves subreddit posts using the Reddit JSON endpoint:

https://www.reddit.com/r/{subreddit}.json

Example:

https://www.reddit.com/r/javascript.json

When a user enters a subreddit name:

The app verifies that the subreddit exists.

It fetches posts using the Reddit JSON feed.

The posts are displayed inside a new lane.

The lane is saved in local storage so it appears again when the page reloads.

Technologies Used

HTML5

CSS3

JavaScript (ES6+)

Reddit JSON API

Local Storage

Installation

Clone the repository:

git clone https://github.com/you/solution-repo.git

Navigate into the project folder:

cd solution-repo

Open the project:

open index.html

Or run it with Live Server if you are using VS Code.

Project Structure
reddit-client
│
├── index.html
├── style.css
├── script.js
└── README.md
Learning Objectives

This project helps practice:

Working with external APIs

Asynchronous JavaScript (fetch / async-await)

Managing application state

Building dynamic UI components

Implementing error handling

Creating responsive layouts

Future Improvements

Possible enhancements:

Infinite scroll for posts

Post preview thumbnails

View comments for each post

Drag-and-drop lane reordering

Dark mode support

Sorting posts by hot/new/top

Author

GitHub:
https://github.com/Danielagboola52