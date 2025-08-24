// module-pyqs.js

// Initialize Lucide icons
lucide.createIcons();

// Function to parse URL parameters
function getQueryParams() {
    const params = {};
    const queryString = window.location.search.substring(1);
    const pairs = queryString.split("&");
    pairs.forEach(pair => {
        const [key, value] = pair.split("=");
        if (key) {
            params[decodeURIComponent(key)] = decodeURIComponent(value || '');
        }
    });
    return params;
}

// Function to fetch PYQs for a specific module
async function fetchPYQs(moduleId) {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
        console.warn('No JWT token found. PYQs cannot be fetched.');
        alert('You must be logged in to view PYQs.');
        window.location.href = 'login.html';
        return [];
    }

    try {
        const response = await fetch(`http://localhost:9000/api/modules/${moduleId}/pyqs`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch PYQs: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('Fetched PYQs data:', data);

        if (!data) {
            console.error('Response data is null or undefined.');
            return [];
        }

        // Determine the structure of the response
        if (Array.isArray(data)) {
            return data; // Response is a direct array
        } else if (data.pyqs && Array.isArray(data.pyqs)) {
            return data.pyqs; // Response contains a 'pyqs' array
        } else if (data && typeof data === 'object') {
            return [data]; // Response is a single object, convert to array
        } else {
            console.error('Unexpected PYQs format:', data);
            return [];
        }
    } catch (error) {
        console.error('Error fetching PYQs:', error);
        alert(`Error fetching PYQs: ${error.message}`);
        return [];
    }
}

// Function to convert Base64 to Blob
function base64ToBlob(base64, mime) {
    try {
        const byteChars = atob(base64);
        const byteNumbers = new Array(byteChars.length).fill(0).map((_, i) => byteChars.charCodeAt(i));
        const byteArray = new Uint8Array(byteNumbers);
        return new Blob([byteArray], { type: mime });
    } catch (error) {
        console.error('Error converting Base64 to Blob:', error);
        return null;
    }
}

// Function to display PYQs in the UI
function displayPYQs(pyqs) {
    const pyqsGrid = document.getElementById('pyqsGrid');
    if (!pyqsGrid) {
        console.error('`pyqsGrid` element not found.');
        return;
    }

    if (pyqs.length === 0) {
        pyqsGrid.innerHTML = `<p>No PYQs available for this module.</p>`;
        return;
    }

    pyqsGrid.innerHTML = ''; // Clear any existing content

    pyqs.forEach(pyq => {
        const pyqCard = document.createElement('div');
        pyqCard.className = 'pyq-card';
        pyqCard.innerHTML = `
            <div class="pyq-header">
                <h3>${pyq.Title || 'Untitled'}</h3>
            </div>
            <div class="pyq-content">
                
                <iframe src="" frameborder="0" class="pyq-viewer"></iframe>
                <button class="download-pyq-btn" onclick="downloadPYQ('${pyq.ID}', '${pyq.Title || 'Untitled'}')">
                    <i data-lucide="download"></i> Download PYQ
                </button>
            </div>
        `;
        pyqsGrid.appendChild(pyqCard);

        const iframe = pyqCard.querySelector('.pyq-viewer');
        if (iframe && pyq.Content) {
            const blob = base64ToBlob(pyq.Content, 'application/pdf');
            if (blob) {
                const blobURL = URL.createObjectURL(blob);
                iframe.src = blobURL;

                iframe.onload = () => {
                    URL.revokeObjectURL(blobURL); // Revoke Blob URL after loading
                };
            } else {
                iframe.src = '';
                const errorMsg = document.createElement('p');
                errorMsg.textContent = 'Failed to load PYQ.';
                pyqCard.querySelector('.pyq-content').appendChild(errorMsg);
            }
        }
    });

    lucide.createIcons();
}

// Function to handle PYQ download
async function downloadPYQ(pyqId, pyqTitle) {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
        alert('You must be logged in to download PYQs.');
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await fetch(`http://localhost:9000/api/pyqs/${pyqId}/download`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error(`Failed to download PYQ: ${response.statusText}`);
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${pyqTitle}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error downloading PYQ:', error);
        alert(`Error downloading PYQ: ${error.message}`);
    }
}

// Function to set the module title based on URL parameters
function setModuleTitle(label) {
    const moduleTitle = document.getElementById('moduleTitle');
    if (moduleTitle) {
        moduleTitle.textContent = `${label} - PYQs`;
    }
}

// Function to show the loading spinner
function showLoadingSpinner() {
    const loadingSpinner = document.getElementById('loadingSpinner');
    if (loadingSpinner) {
        loadingSpinner.style.display = 'flex';
    }
}

// Function to hide the loading spinner
function hideLoadingSpinner() {
    const loadingSpinner = document.getElementById('loadingSpinner');
    if (loadingSpinner) {
        loadingSpinner.style.display = 'none';
    }
}

// Initialize the page
document.addEventListener('DOMContentLoaded', async () => {
    const params = getQueryParams();
    const moduleId = params['moduleId'];
    const moduleLabel = params['name'] || 'Selected Module';

    if (!moduleId) {
        alert('No module selected.');
        window.location.href = 'index.html';
        return;
    }

    setModuleTitle(moduleLabel);

    showLoadingSpinner();
    const pyqs = await fetchPYQs(moduleId);
    hideLoadingSpinner();

    displayPYQs(pyqs);
});

// Set current year in footer
const yearSpan = document.getElementById('year');
if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
}

// Add click handlers for auth buttons
function handleLogin() {
    window.location.href = 'login.html';
}

function handleSignup() {
    window.location.href = 'signup.html';
}
