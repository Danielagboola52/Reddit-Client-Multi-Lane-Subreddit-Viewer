// ===========================
// GLOBAL VARIABLES & STATE
// ===========================

// Store all active lanes (subreddits)
let activeLanes = [];

// DOM Elements - we'll cache these for better performance
let subredditInput;
let addSubredditBtn;
let lanesContainer;

// ===========================
// INITIALIZATION
// ===========================

/**
 * This function runs when the page loads
 * It sets up event listeners and loads saved lanes from localStorage
 */
function init() {
    console.log('🚀 App initialized!');
    
    // Get DOM elements and store them in variables
    subredditInput = document.getElementById('subredditInput');
    addSubredditBtn = document.getElementById('addSubredditBtn');
    lanesContainer = document.getElementById('lanesContainer');
    
    // Set up event listeners
    setupEventListeners();
    
    // Load saved lanes from localStorage (we'll implement this later)
    loadSavedLanes();
}

// ===========================
// EVENT LISTENERS SETUP
// ===========================

/**
 * Set up all event listeners for the app
 */
function setupEventListeners() {
    // Click event for the add button
    addSubredditBtn.addEventListener('click', handleAddSubreddit);
    
    // Enter key press in the input field
    subredditInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            handleAddSubreddit();
        }
    });
}

// ===========================
// MAIN FUNCTIONS
// ===========================

/**
 * Handles adding a new subreddit lane
 * This function is called when user clicks the button or presses Enter
 */
async function handleAddSubreddit() {
    // Get the subreddit name and remove extra spaces
    const subredditName = subredditInput.value.trim();
    
    // Validation: Check if input is empty
    if (!subredditName) {
        alert('Please enter a subreddit name!');
        return;
    }
    
    // Check if this subreddit is already added
    if (activeLanes.includes(subredditName.toLowerCase())) {
        alert('This subreddit is already added!');
        return;
    }
    
    console.log(`📥 Fetching data for r/${subredditName}...`);
    
    // Clear the input field
    subredditInput.value = '';
    
    // Remove empty state if it exists
    removeEmptyState();
    
    // Try to fetch and display the subreddit
    try {
        await fetchAndDisplaySubreddit(subredditName);
    } catch (error) {
        console.error('Error adding subreddit:', error);
    }
}

/**
 * Fetches posts from a subreddit and displays them in a lane
 * @param {string} subredditName - The name of the subreddit
 */
async function fetchAndDisplaySubreddit(subredditName) {
    // First, create the lane with a loading state
    const laneId = createLane(subredditName);
    const laneElement = document.getElementById(laneId);
    const laneContent = laneElement.querySelector('.lane-content');
    
    // Show loading spinner
    laneContent.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <p>Loading posts...</p>
        </div>
    `;
    
    try {
        console.log('🔵 BEFORE fetch - About to request data from Reddit');
        // Fetch data from Reddit's JSON API
        const url = `https://www.reddit.com/r/${subredditName}.json`;
        console.log(`🌐 Fetching from: ${url}`);
        
        const response = await fetch(url);
        
        console.log('🟢 AFTER fetch - Response received:', response);
        
        // Check if the response is ok (status 200-299)
        if (!response.ok) {
            throw new Error(`Subreddit not found or API error (Status: ${response.status})`);
        }
        
        const data = await response.json();
        console.log('✅ Data received:', data);
        
        // Extract posts from the response
        const posts = data.data.children;
        
        // Check if there are any posts
        if (posts.length === 0) {
            laneContent.innerHTML = '<p class="error-message">No posts found in this subreddit.</p>';
            return;
        }
        
        // Add this subreddit to active lanes
        activeLanes.push(subredditName.toLowerCase());
        
        // Display the posts
        displayPosts(laneContent, posts);
        
        // Save lanes to localStorage
        saveLanesToStorage();
        
    } catch (error) {
        console.error('❌ Error fetching subreddit:', error);
        
        // Show error message in the lane
        laneContent.innerHTML = `
            <div class="error-message">
                <strong>Error!</strong><br>
                ${error.message}
            </div>
        `;
        
        // Remove the lane after 3 seconds if it failed
        setTimeout(() => {
            removeLane(laneId, subredditName);
        }, 3000);
    }
}

/**
 * Creates a new lane (column) for a subreddit
 * @param {string} subredditName - The name of the subreddit
 * @returns {string} The ID of the created lane
 */
function createLane(subredditName) {
    const laneId = `lane-${subredditName.toLowerCase()}`;
    
    // Create the lane HTML
    const laneHTML = `
        <div id="${laneId}" class="lane">
            <div class="lane-header">
                <div class="lane-title">
                    <h2>r/${subredditName}</h2>
                </div>
                <div class="lane-actions">
                    <button class="btn-icon" onclick="refreshLane('${subredditName}')" title="Refresh">
                        🔄
                    </button>
                    <button class="btn-icon" onclick="removeLane('${laneId}', '${subredditName}')" title="Remove">
                        ❌
                    </button>
                </div>
            </div>
            <div class="lane-content">
                <!-- Posts will be loaded here -->
            </div>
        </div>
    `;
    
    // Add the lane to the container
    lanesContainer.insertAdjacentHTML('beforeend', laneHTML);
    
    return laneId;
}

/**
 * Displays posts in a lane
 * @param {HTMLElement} container - The container to display posts in
 * @param {Array} posts - Array of post objects from Reddit API
 */
function displayPosts(container, posts) {
    // Clear the container
    container.innerHTML = '';
    
    // Loop through each post and create a card
    posts.forEach(post => {
        const postData = post.data;
        
        // Create post card HTML
        const postCard = createPostCard(postData);
        
        // Add the post card to the container
        container.insertAdjacentHTML('beforeend', postCard);
    });
}

/**
 * Creates HTML for a single post card
 * @param {Object} postData - Post data from Reddit API
 * @returns {string} HTML string for the post card
 */
function createPostCard(postData) {
    // Extract relevant data
    const title = postData.title;
    const author = postData.author;
    const score = postData.score;
    const numComments = postData.num_comments;
    const url = `https://www.reddit.com${postData.permalink}`;
    
    // Format the score (e.g., 1500 -> 1.5k)
    const formattedScore = formatNumber(score);
    
    return `
        <div class="post-card" onclick="window.open('${url}', '_blank')">
            <div class="post-votes">
                <span>⬆️ ${formattedScore}</span>
            </div>
            <div class="post-title">${escapeHtml(title)}</div>
            <div class="post-meta">
                <span class="post-author">👤 u/${author}</span>
                <span class="post-comments">💬 ${numComments}</span>
            </div>
        </div>
    `;
}

/**
 * Refreshes a lane (re-fetches data)
 * @param {string} subredditName - The name of the subreddit
 */
async function refreshLane(subredditName) {
    console.log(`🔄 Refreshing r/${subredditName}...`);
    
    const laneId = `lane-${subredditName.toLowerCase()}`;
    const laneElement = document.getElementById(laneId);
    const laneContent = laneElement.querySelector('.lane-content');
    
    // Show loading state
    laneContent.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <p>Refreshing...</p>
        </div>
    `;
    
    // Fetch new data
    try {
        const url = `https://www.reddit.com/r/${subredditName}.json`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Failed to refresh');
        }
        
        const data = await response.json();
        const posts = data.data.children;
        
        displayPosts(laneContent, posts);
        console.log('✅ Lane refreshed successfully!');
        
    } catch (error) {
        console.error('❌ Error refreshing lane:', error);
        laneContent.innerHTML = '<p class="error-message">Failed to refresh. Please try again.</p>';
    }
}

/**
 * Removes a lane from the display
 * @param {string} laneId - The ID of the lane element
 * @param {string} subredditName - The name of the subreddit
 */
function removeLane(laneId, subredditName) {
    const laneElement = document.getElementById(laneId);
    
    if (laneElement) {
        // Remove from DOM
        laneElement.remove();
        
        // Remove from active lanes array
        activeLanes = activeLanes.filter(lane => lane !== subredditName.toLowerCase());
        
        // Save updated lanes
        saveLanesToStorage();
        
        // Check if we should show empty state
        if (activeLanes.length === 0) {
            showEmptyState();
        }
        
        console.log(`🗑️ Removed r/${subredditName}`);
    }
}

// ===========================
// HELPER FUNCTIONS
// ===========================

/**
 * Removes the empty state message
 */
function removeEmptyState() {
    const emptyState = lanesContainer.querySelector('.empty-state');
    if (emptyState) {
        emptyState.remove();
    }
}

/**
 * Shows the empty state message
 */
function showEmptyState() {
    lanesContainer.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon">📭</div>
            <h3>No subreddits added yet</h3>
            <p>Add your first subreddit to get started!</p>
        </div>
    `;
}

/**
 * Formats large numbers (e.g., 1500 -> 1.5k)
 * @param {number} num - The number to format
 * @returns {string} Formatted number string
 */
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
}

/**
 * Escapes HTML to prevent XSS attacks
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===========================
// LOCAL STORAGE FUNCTIONS
// ===========================

/**
 * Saves active lanes to localStorage
 */
function saveLanesToStorage() {
    try {
        localStorage.setItem('redditLanes', JSON.stringify(activeLanes));
        console.log('💾 Lanes saved to localStorage');
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
}

/**
 * Loads saved lanes from localStorage
 */
function loadSavedLanes() {
    try {
        const savedLanes = localStorage.getItem('redditLanes');
        
        if (savedLanes) {
            const lanes = JSON.parse(savedLanes);
            console.log('📂 Loading saved lanes:', lanes);
            
            // Load each saved lane
            lanes.forEach(subredditName => {
                fetchAndDisplaySubreddit(subredditName);
            });
        }
    } catch (error) {
        console.error('Error loading from localStorage:', error);
    }
}

// ===========================
// START THE APP
// ===========================

// Wait for the DOM to fully load, then initialize
document.addEventListener('DOMContentLoaded', init);