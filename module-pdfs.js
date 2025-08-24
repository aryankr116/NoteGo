// module-pdfs.js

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

// Function to fetch PDFs for a specific module
async function fetchPDFs(moduleId) {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
        console.warn('No JWT token found. PDFs cannot be fetched.');
        alert('You must be logged in to view PDFs.');
        window.location.href = 'login.html';
        return [];
    }

    try {
        const response = await fetch(`http://localhost:9000/api/modules/${moduleId}/pdfs`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch PDFs. Please ensure you are logged in.');
        }

        const data = await response.json();
        console.log('Fetched PDFs data:', data);

        // Determine the structure of the response
        if (Array.isArray(data)) {
            // Response is a direct array
            return data;
        } else if (Array.isArray(data.pdfs)) {
            // Response contains a 'pdfs' array
            return data.pdfs;
        } else if (data && typeof data === 'object') {
            // Response is a single object, convert to array
            return [data];
        } else {
            // Unexpected structure
            console.error('Unexpected PDFs format:', data);
            return [];
        }
    } catch (error) {
        console.error('Error fetching PDFs:', error);
        alert(`Error fetching PDFs: ${error.message}`);
        return [];
    }
}

// Function to convert Base64 to Blob
function base64ToBlob(base64, mime) {
    const byteChars = atob(base64);
    const byteNumbers = new Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) {
        byteNumbers[i] = byteChars.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mime });
}

// Function to display PDFs in the UI
function displayPDFs(pdfs) {
    const pdfsGrid = document.getElementById('pdfsGrid');
    if (!pdfsGrid) {
        console.error('`.pdfsGrid` element not found.');
        return;
    }

    if (pdfs.length === 0) {
        pdfsGrid.innerHTML = `<p>No PDFs available for this module.</p>`;
        return;
    }

    pdfsGrid.innerHTML = ''; // Clear any existing content

    pdfs.forEach(pdf => {
        const pdfCard = document.createElement('div');
        pdfCard.className = 'pdf-card';
        pdfCard.innerHTML = `
            <div class="pdf-header">
                <h3>${pdf.Title}</h3>
            </div>
            <div class="pdf-content">
                
                <iframe src="" frameborder="0" class="pdf-viewer"></iframe>
                <button class="download-pdf-btn" onclick="downloadPDF(${pdf.ID}, '${pdf.Title}')">
                    <i data-lucide="download"></i> Download PDF
                </button>
            </div>
        `;
        pdfsGrid.appendChild(pdfCard);

        // Handle PDF rendering with Blob URL
        const iframe = pdfCard.querySelector('.pdf-viewer');
        if (iframe) {
            try {
                const blob = base64ToBlob(pdf.Content, 'application/pdf');
                const blobURL = URL.createObjectURL(blob);
                iframe.src = blobURL;

                // Optional: Revoke the Blob URL after the PDF is loaded to free memory
                iframe.onload = () => {
                    URL.revokeObjectURL(blobURL);
                };
            } catch (error) {
                console.error('Error rendering PDF:', error);
                iframe.src = '';
                const errorMsg = document.createElement('p');
                errorMsg.textContent = 'Failed to load PDF.';
                pdfCard.querySelector('.pdf-content').appendChild(errorMsg);
            }
        }
    });

    lucide.createIcons();
}

// Function to handle PDF download
async function downloadPDF(pdfId, pdfTitle) {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
        alert('You must be logged in to download PDFs.');
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await fetch(`http://localhost:9000/api/pdfs/${pdfId}/download`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to download PDF.');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${pdfTitle}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error downloading PDF:', error);
        alert(`Error downloading PDF: ${error.message}`);
    }
}

// Function to set the module title based on URL parameters
function setModuleTitle(label) {
    const moduleTitle = document.getElementById('moduleTitle');
    if (moduleTitle) {
        moduleTitle.textContent = `${label} - PDFs`;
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
    const pdfs = await fetchPDFs(moduleId);
    hideLoadingSpinner();

    displayPDFs(pdfs);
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
