// department-search.js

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

// Function to fetch modules for a specific branch
async function fetchModules(branchId) {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
        console.warn('No JWT token found. Modules cannot be fetched.');
        alert('You must be logged in to view modules.');
        window.location.href = 'login.html';
        return [];
    }

    try {
        const response = await fetch(`http://localhost:9000/api/branches/${branchId}/modules`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch modules. Please ensure you are logged in.');
        }

        const data = await response.json();
        console.log('Fetched modules data:', data);

        // Determine the structure of the response
        if (Array.isArray(data)) {
            // Response is a direct array
            return data;
        } else if (Array.isArray(data.modules)) {
            // Response contains a 'modules' array
            return data.modules;
        } else if (data && typeof data === 'object') {
            // Response is a single object, convert to array
            return [data];
        } else {
            // Unexpected structure
            console.error('Unexpected modules format:', data);
            return [];
        }
    } catch (error) {
        console.error('Error fetching modules:', error);
        alert(`Error fetching modules: ${error.message}`);
        return [];
    }
}

// Function to display modules in the UI
function displayModules(modules) {
    const modulesGrid = document.getElementById('modulesGrid');
    if (!modulesGrid) {
        console.error('#modulesGrid element not found.');
        return;
    }

    if (modules.length === 0) {
        modulesGrid.innerHTML = `<p>No modules available for this branch.</p>`;
        return;
    }

    modulesGrid.innerHTML = ''; // Clear any existing content

    modules.forEach(module => {
        const moduleCard = document.createElement('div');
        moduleCard.className = 'module-card';
        moduleCard.innerHTML = `
            <div class="module-header">
                <h3 class="module-name">${module.Name}</h3>
            </div>
           
            <div class="module-footer">
                <button class="view-pdfs-btn" onclick="viewPDFs(${module.ID}, '${module.Name}')">Notes</button>
                <button class="view-pdfs-btn" onclick="viewPYQs(${module.ID}, '${module.Name}')">PYQs-FAQs</button>
            </div>
        `;
        modulesGrid.appendChild(moduleCard);
    });

    lucide.createIcons();
}

// Function to handle viewing PDFs for a module
function viewPDFs(moduleId, moduleName) {
    const encodedModuleName = encodeURIComponent(moduleName);
    window.location.href = `module-pdfs.html?moduleId=${moduleId}&name=${encodedModuleName}`;
}
function viewPYQs(moduleId, moduleName) {
    const encodedModuleName = encodeURIComponent(moduleName);
    window.location.href = `module-pyqs.html?moduleId=${moduleId}&name=${encodedModuleName}`;
}

// Function to set the department title based on URL parameters
function setDepartmentTitle(label) {
    const departmentTitle = document.getElementById('departmentTitle');
    if (departmentTitle) {
        departmentTitle.textContent = `${label}- Subjects`;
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
    const branchId = params['department'];
    const branchLabel = params['label'] || 'Selected Branch';

    if (!branchId) {
        alert('No branch selected.');
        window.location.href = 'index.html';
        return;
    }

    setDepartmentTitle(branchLabel);

    showLoadingSpinner();
    const modules = await fetchModules(branchId); // <--- Here
    window.modulesList = modules; // Save the modules globally
    hideLoadingSpinner();
    

    displayModules(modules);
});

// Set current year in footer
const yearSpan = document.getElementById('year');
if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
}

// Add click handlers for auth buttons (if not already present via auth.js)
function handleLogin() {
    window.location.href = 'login.html';
}

function handleSignup() {
    window.location.href = 'signup.html';
}
// Function to filter and display modules based on search query
function filterModules(query, modules) {
    const modulesGrid = document.getElementById('modulesGrid');
    if (!modulesGrid) {
        console.error('#modulesGrid element not found.');
        return;
    }

    // Convert query to lowercase for case-insensitive search
    const searchQuery = query.toLowerCase();

    // Filter modules based on the search query
    const filteredModules = modules.filter(module =>
        module.Name.toLowerCase().includes(searchQuery)
    );

    // Display the filtered modules
    displayModules(filteredModules);

    // If no modules match, show a message
    if (filteredModules.length === 0) {
        modulesGrid.innerHTML = `<p>No modules found matching your search.</p>`;
    }
}

// Attach an event listener to the search input
document.addEventListener('DOMContentLoaded', () => {
    const moduleSearchInput = document.getElementById('moduleSearchInput');
    if (moduleSearchInput) {
        moduleSearchInput.addEventListener('input', event => {
            const query = event.target.value;

            // Use previously fetched modules for filtering
            if (window.modulesList) {
                filterModules(query, window.modulesList);
            }
        });
    }
});
