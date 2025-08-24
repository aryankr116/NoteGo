// DOM Elements
const form = document.getElementById('resetForm');
const emailInput = document.getElementById('email');
const submitButton = document.getElementById('submitButton');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const successMessage = document.getElementById('successMessage');

// Helper functions
const showError = (message) => {
  errorText.textContent = message;
  errorMessage.classList.remove('hidden');
};

const hideMessages = () => {
  errorMessage.classList.add('hidden');
  successMessage.classList.add('hidden');
};

const setLoadingState = () => {
  submitButton.disabled = true;
  submitButton.innerHTML = `
    <div class="spinner"></div>
    <span style="margin-left: 0.5rem">Sending Instructions...</span>
  `;
};

const setSuccessState = () => {
  successMessage.classList.remove('hidden');
  emailInput.disabled = true;
  submitButton.disabled = true;
  submitButton.style.background = '#9CA3AF';
  submitButton.innerHTML = `
    <span>Instructions Sent</span>
    <span class="button-icon">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    </span>
  `;
};

const resetButton = () => {
  submitButton.disabled = false;
  submitButton.innerHTML = `
    Reset Password
    <span class="button-icon">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="5" y1="12" x2="19" y2="12"></line>
        <polyline points="12 5 19 12 12 19"></polyline>
      </svg>
    </span>
  `;
};

// Form submission handler
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideMessages();

  if (!emailInput.value) {
    showError('Please enter your email address');
    return;
  }

  setLoadingState();

  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setSuccessState();
  } catch (error) {
    showError('Something went wrong. Please try again.');
    resetButton();
  }
});