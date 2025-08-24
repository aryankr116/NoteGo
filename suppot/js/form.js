class SupportForm {
    constructor() {
        this.form = document.getElementById('supportForm');
        this.submitButton = document.getElementById('submitButton');
        this.buttonContent = this.submitButton.querySelector('.button-content');
        this.loadingSpinner = this.submitButton.querySelector('.loading-spinner');

        this.initialize();
    }

    initialize() {
        // Initialize EmailJS
        emailjs.init("UJjccamPTknP21Of5"); // Replace with your EmailJS public key

        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    setLoading(isLoading) {
        this.submitButton.disabled = isLoading;
        this.buttonContent.classList.toggle('hidden', isLoading);
        this.loadingSpinner.classList.toggle('hidden', !isLoading);
    }

    async handleSubmit(e) {
        e.preventDefault();
        this.setLoading(true);

        const formData = {
            to_email: 'vanshsantoki@gmail.com',
            from_name: this.form.name.value,
            email: this.form.email.value,
            college: this.form.college.value,
            message: this.form.message.value
        };

        try {
            await emailjs.send(
                'service_u08kt8a', // Replace with your EmailJS service ID
                'template_ote063p', // Replace with your EmailJS template ID
                formData
            );

            toast.show('Message sent successfully!', 'success');
            this.form.reset();
        } catch (error) {
            toast.show('Failed to send message. Please try again.', 'error');
        } finally {
            this.setLoading(false);
        }
    }
}

// Initialize the form
new SupportForm();