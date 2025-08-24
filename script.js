// script.js

// Initialize Lucide icons
lucide.createIcons();

// Function to fetch branches from the API
async function fetchBranches() {
    const token = localStorage.getItem('jwtToken');
    // if (!token) {
    //     console.warn('No JWT token found. Branches cannot be fetched.');
    //     return [];
    // }

    try {
        const response = await fetch('http://localhost:9000/api/branches', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch branches. Please ensure you are logged in.');
        }

        const data = await response.json();
        console.log('Fetched branches data:', data);

        // Determine the structure of the response
        if (Array.isArray(data)) {
            // Response is a direct array
            return data;
        } else if (Array.isArray(data.branches)) {
            // Response contains a 'branches' array
            return data.branches;
        } else {
            // Unexpected structure
            console.error('Unexpected branches format:', data);
            return [];
        }
    } catch (error) {
        console.error('Error fetching branches:', error);
        alert(`Error fetching branches: ${error.message}`);
        return [];
    }
}

// Function to map branch data to department format
function mapBranchesToDepartments(branches) {
    // Assuming each branch has at least an ID and Name
    // Customize icons, descriptions, and gradients as needed
    return branches.map(branch => ({
        id: branch.ID.toString(),
        icon: 'building', // Default icon, customize as needed
        label: branch.Name.toUpperCase(),
        description: `${branch.Name} Department`,
        gradient: getRandomGradient()
    }));
}

// Function to generate a random gradient (for visual differentiation)
function getRandomGradient() {
    const gradients = [
        'linear-gradient(135deg, #60a5fa, #0ea5e9)',
        'linear-gradient(135deg, #4ade80, #059669)',
        'linear-gradient(135deg, #e879f9, #c026d3)',
        'linear-gradient(135deg, #fb923c, #ea580c)',
        'linear-gradient(135deg, #f472b6, #ec4899)',
        'linear-gradient(135deg, #a78bfa, #8b5cf6)',
        'linear-gradient(135deg, #fca5a5, #f87171)',
        'linear-gradient(135deg, #facc15, #eab308)',
    ];
    return gradients[Math.floor(Math.random() * gradients.length)];
}

// Function to safely toggle elements
function safeToggle(element, className) {
    if (element && element.classList) {
        element.classList.toggle(className);
        return element.classList.contains(className);
    }
    return false;
}

// Function to safely set transform style
function safeSetTransform(element, transform) {
    if (element && element.style) {
        element.style.transform = transform;
    }
}

// Function to display branches as department buttons
async function displayBranches() {
    const departmentGrid = document.querySelector('.year-grid');
    if (!departmentGrid) {
        console.warn("`.year-grid` element not found. Skipping branch buttons initialization.");
        return;
    }

    const branches = await fetchBranches();
    if (branches.length === 0) {
        departmentGrid.innerHTML = `<p>No branches available.</p>`;
        return;
    }

    const departments = mapBranchesToDepartments(branches);

    departments.forEach(({ id, icon, label, description, gradient }) => {
        const button = document.createElement('button');
        button.className = 'year-button';
        button.style.background = '#ffffff';
        button.style.border = '1px solid #e5e7eb';
        
        button.innerHTML = `
            <div class="year-button-content">
                <i data-lucide="${icon}"></i>
                <h3>${label}</h3>
                <p>${description}</p>
            </div>
        `;

        button.style.setProperty('--gradient', gradient);
        button.style.setProperty('--text-color', '#ffffff');

        button.addEventListener('mouseenter', () => {
            button.style.background = gradient;
            button.style.color = '#ffffff';
            const icons = button.querySelectorAll('i');
            icons.forEach(iconEl => iconEl.style.color = '#ffffff');
        });

        button.addEventListener('mouseleave', () => {
            button.style.background = '#ffffff';
            button.style.color = '#1f2937';
            const icons = button.querySelectorAll('i');
            icons.forEach(iconEl => iconEl.style.color = '#4f46e5');
        });

        button.addEventListener('click', () => {
            window.location.href = `department-search.html?department=${id}&label=${encodeURIComponent(label)}`;
        });

        departmentGrid.appendChild(button);
        lucide.createIcons({
            icons: [icon],
            element: button
        });
    });
}

// Subject search configuration
const subjectConfig = {
    // ... existing subjectConfig ...
};

// Search functionality
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

if (searchInput && searchResults) {
    let searchTimeout;

    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        
        searchTimeout = setTimeout(() => {
            const query = e.target.value.toLowerCase().trim();
            
            if (query.length > 0) {
                const matches = Object.entries(subjectConfig)
                    .filter(([key, value]) => 
                        key.includes(query) || 
                        value.name.toLowerCase().includes(query) ||
                        value.dept.toLowerCase().includes(query)
                    )
                    .map(([_, value]) => value);

                displaySearchResults(matches);
            } else {
                hideSearchResults();
            }
        }, 300);
    });

    // Close search results when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            hideSearchResults();
        }
    });
}

function displaySearchResults(results) {
    if (!searchResults) return;

    if (results.length === 0) {
        searchResults.innerHTML = `
            <div class="no-results">
                <i data-lucide="search-x"></i>
                <p>No subjects found</p>
            </div>
        `;
    } else {
        searchResults.innerHTML = results.map(result => `
            <div class="search-result-item" data-department="${result.dept}" data-label="${result.label}">
                <div class="result-content">
                    <div class="result-icon">
                        <i data-lucide="${getDepartmentIcon(result.dept)}"></i>
                    </div>
                    <div class="result-text">
                        <span class="result-title">${result.name}</span>
                        <span class="result-department">${result.dept.toUpperCase()} Department</span>
                    </div>
                </div>
                <i data-lucide="chevron-right" class="result-arrow"></i>
            </div>
        `).join('');

        // Add click handlers to search results
        searchResults.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', () => {
                const dept = item.dataset.department;
                const label = item.dataset.label;
                window.location.href = `department-search.html?department=${dept}&label=${encodeURIComponent(label)}`;
            });
        });
    }

    searchResults.classList.add('active');
    lucide.createIcons();
}

function hideSearchResults() {
    if (searchResults) {
        searchResults.classList.remove('active');
    }
}

function getDepartmentIcon(dept) {
    const icons = {
        cse: 'cpu',
        mechanical: 'tool',
        electrical: 'zap',
        civil: 'building'
    };
    return icons[dept] || 'book';
}

// Initialize department selector by displaying branches
document.addEventListener('DOMContentLoaded', () => {
    displayBranches();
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
document.getElementById('searchInput').addEventListener('input', function () {
    const searchQuery = this.value.toLowerCase();
    const gridItems = document.querySelectorAll('#dataGrid .grid-item');

    gridItems.forEach(item => {
        const text = item.textContent.toLowerCase();
        if (text.includes(searchQuery)) {
            item.style.display = '';
        } else {
            item.style.display = 'none';
        }
    });
});
// Function to fetch all departments/modules
async function fetchModules() {
    const token = localStorage.getItem('jwtToken');
    // if (!token) {
    //     console.warn('No JWT token found. Modules cannot be fetched.');
    //     alert('You must be logged in to view modules.');
    //     window.location.href = 'login.html';
    //     return [];
    // }

    try {
        const response = await fetch(`http://localhost:9000/api/branches/2/modules`, {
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

        if (Array.isArray(data)) {
            return data; // Return if response is a direct array
        } else if (Array.isArray(data.modules)) {
            return data.modules; // If response contains a "modules" array
        } else {
            return []; // Handle unexpected structure
        }
    } catch (error) {
        console.error('Error fetching modules:', error);
        alert(`Error fetching modules: ${error.message}`);
        return [];
    }
}

// Function to display modules dynamically in the UI
function displayModules(modules) {
    const yearGrid = document.querySelector('.year-grid');
    if (!yearGrid) {
        console.error('.year-grid element not found.');
        return;
    }

    yearGrid.innerHTML = ''; // Clear existing content

    if (modules.length === 0) {
        yearGrid.innerHTML = `<p>No subjects or modules found.</p>`;
        return;
    }

    modules.forEach((module) => {
        const moduleCard = document.createElement('div');
        moduleCard.className = 'year-card';
        moduleCard.innerHTML = `
            <div class="module-header">
                <h3>${module.Name}</h3>
            </div>
            <div class="module-footer">
                <button class="view-btn" onclick="viewDetails(${module.ID}, '${module.Name}')">View Details</button>
            </div>
        `;
        yearGrid.appendChild(moduleCard);
    });

    lucide.createIcons(); // Refresh Lucide icons
}

// Function to handle module detail viewing
function viewDetails(moduleId, moduleName) {
    const encodedName = encodeURIComponent(moduleName);
    window.location.href = `department-search.html?department=${moduleId}&label=${encodedName}`;
}

// Function to initialize the page
document.addEventListener('DOMContentLoaded', async () => {
    showLoadingSpinner();

    const modules = await fetchModules();
    window.modulesList = modules; // Save globally for search functionality

   
});

// Function to show loading spinner
function showLoadingSpinner() {
    const loadingSpinner = document.getElementById('loadingSpinner');
    if (loadingSpinner) {
        loadingSpinner.style.display = 'flex';
    }
}

// Function to hide loading spinner
function hideLoadingSpinner() {
    const loadingSpinner = document.getElementById('loadingSpinner');
    if (loadingSpinner) {
        loadingSpinner.style.display = 'none';
    }
}

// Attach event listener for search input

// Ensure this code runs after the DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {
    const searchBox = document.querySelector("#searchInput");
    const searchResults = document.getElementById("searchResults");
    console.log("s1");
    if (searchBox && searchResults) {
        let searchTimeout;

        searchBox.addEventListener("input", (event) => {
            clearTimeout(searchTimeout);
            const query = event.target.value.trim().toLowerCase();

            if (query.length > 0) {
                searchTimeout = setTimeout(async () => {
                    try {
                        // Call the search API
                        const response = await fetch(`http://localhost:9000/api/search?q=${encodeURIComponent(query)}`);
                        if (!response.ok) throw new Error("Failed to fetch search results");

                        const results = await response.json();
                        displaySearchResults(results); // Display the results
                    } catch (error) {
                        console.error("Search error:", error);
                        // alert("An error occurred while searching.");
                    }
                }, 300); // Debounce delay
            } else {
                hideSearchResults();
            }
        });

        document.addEventListener("click", (e) => {
            if (!e.target.closest(".search-container")) {
                hideSearchResults();
            }
        });
    }

    function displaySearchResults(results) {
        if (!searchResults) return;

        if (results.length === 0) {
            searchResults.innerHTML = `<p>No results found.</p>`;
        } else {
            searchResults.innerHTML = results
                .map(result => `
                    <div class="search-result-item" data-id="${result.id}" data-type="${result.type}">
                        <div>${result.title}</div>
                    </div>
                `)
                .join("");

            searchResults.querySelectorAll(".search-result-item").forEach(item => {
                item.addEventListener("click", () => {
                    const id = item.dataset.id;
                    const type = item.dataset.type;

                    // Redirect based on the item type
                    window.location.href = type === "pdf"
                        ? `http://localhost:9000/api/pdfs/${id}/download`
                        : `http://localhost:9000/api/pyqs/${id}/download`;
                });
            });
        }

        searchResults.classList.add("active");
    }

    function hideSearchResults() {
        if (searchResults) {
            searchResults.innerHTML = "";
            searchResults.classList.remove("active");
        }
    }
});

