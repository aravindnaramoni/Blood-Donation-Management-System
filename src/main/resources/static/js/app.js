document.addEventListener("DOMContentLoaded", function () {
    // Enable Bootstrap client-side validation styling
    const forms = document.querySelectorAll(".needs-validation");
    Array.prototype.slice.call(forms).forEach(function (form) {
        form.addEventListener("submit", function (event) {
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }
            form.classList.add("was-validated");
        }, false);
    });

    // Confirm destructive actions via data-confirm attribute
    const confirmForms = document.querySelectorAll("form[data-confirm]");
    confirmForms.forEach(function (form) {
        form.addEventListener("submit", function (event) {
            const msg = form.getAttribute("data-confirm") || "Are you sure you want to proceed?";
            if (!window.confirm(msg)) {
                event.preventDefault();
            }
        });
    });

    // Auto-dismiss transient success alerts after 6 seconds
    const alerts = document.querySelectorAll(".alert-dismissible[data-auto-dismiss='true']");
    alerts.forEach(function (alertEl) {
        window.setTimeout(function () {
            if (window.bootstrap && window.bootstrap.Alert) {
                const bsAlert = window.bootstrap.Alert.getOrCreateInstance(alertEl);
                bsAlert.close();
            }
        }, 6000);
    });
});
