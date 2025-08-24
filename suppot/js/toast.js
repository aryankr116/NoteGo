class Toast {
    constructor() {
        this.toast = document.getElementById('toast');
        this.toastMessage = document.getElementById('toastMessage');
        this.timeoutId = null;
    }

    show(message, type = 'success') {
        if (this.timeoutId) {
            clearTimeout(this.timeoutId);
        }

        this.toastMessage.textContent = message;
        this.toast.classList.remove('hidden', 'success', 'error');
        this.toast.classList.add(type);

        this.timeoutId = setTimeout(() => {
            this.hide();
        }, 3000);
    }

    hide() {
        this.toast.classList.add('hidden');
    }
}

const toast = new Toast();