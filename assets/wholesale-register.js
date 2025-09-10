$("document").ready(function () {
    console.log("wholesale-register.js loaded");
    setupListeners();
});

function setupListeners() {
    // VAT number input
    let timeoutId = null;

    $("#wholesale-form-vat").on("input", function () {
        const vatNumber = $(this).val();
        if (vatNumber.length >= 9) {
            // Clear the previous timeout if it exists
            if (timeoutId) {
                clearTimeout(timeoutId);
            }

            // Set a new timeout
            timeoutId = setTimeout(validateForm, 1000); // 1000 milliseconds = 1 second
        }
    });
}

async function validateForm() {
    // disable submit button
    const submitButton = $("#wholesale-register-submit");
    $(submitButton).prop("disabled", true);

    const vatNumber = $("#wholesale-form-vat").val();
    const errorBox = $("#wholesale-form-error");

    // Hide errors
    $(errorBox).addClass("hidden");
    $(errorBox).find(".error-message__text").text("");

    // Validate VAT number
    try {
        const res = await fetch(`https://controleerbtwnummer.eu/api/validate/${vatNumber}.json`);
        const data = await res.json();
        console.log("data:", data);
        if (data.valid) {
            // enable submit button
            $(submitButton).prop("disabled", false);
        } else {
            $(errorBox).find(".error-message__text").text("Het ingevoerde BTW nummer is ongeldig.");
            $(errorBox).removeClass("hidden");
            // disable submit button
            $(submitButton).prop("disabled", true);
        }
    } catch (error) {
        console.error(error);
    }
}
