$(window).on("load", function () {
    // Function to calculate and set the total price excluding taxes
    function calculateAndSetTotalPrice() {
        const pricesContainer = document.querySelectorAll(".line-item__price-list-container");
        if (pricesContainer.length === 0) {
            console.error("Prices container not found.");
            return;
        }

        // find the ymq-b2b-price-span class elements in the pricescontainer
        const priceElements = $(pricesContainer).find(".ymq-b2b-vat-price").find(".ymq-b2b-price-span");
        if (priceElements.length === 0) {
            console.error("Price elements not found.");
            return;
        }

        // add all prices
        let total = 0;
        priceElements.each(function (index, element) {
            const priceAttr = $(element).attr("ymq-b2b-money");
            if (!priceAttr) {
                console.error("Price attribute 'ymq-b2b-money' not found on element:", element);
                return;
            }

            const price = parseFloat(priceAttr.replace(",", ".").replace("€", "").trim());
            if (isNaN(price)) {
                console.error("Invalid price value:", priceAttr);
                return;
            }

            console.log(`Price for element ${index}: ${price}`);
            total += price;
        });

        console.log(`Total price calculated: ${total}`);

        // set the total price
        $("#ymq-total-cart-price")
            .find(".ymq-b2b-price-span")
            .text(`€ ${total.toFixed(2).replace(".", ",")}`);
    }

    // Initial calculation on page load
    calculateAndSetTotalPrice();

    // add mutation observer for id 'ymq-total-cart-price'
    var targetNode = document.getElementById("ymq-total-cart-price");
    if (!targetNode) {
        console.error("Target node 'ymq-total-cart-price' not found.");
        return;
    }

    var config = { attributes: true, childList: true, subtree: true };
    var callback = function (mutationsList, observer) {
        for (var mutation of mutationsList) {
            if (mutation.type == "childList") {
                setOrderLimitText();

                // Recalculate and set the total price
                calculateAndSetTotalPrice();

                // We want to disconnect the observer to prevent an infinite loop
                observer.disconnect();

                // reconnect the observer
                observer.observe(targetNode, config);
            }
        }
    };

    var observer = new MutationObserver(callback);
    observer.observe(targetNode, config);
});

function setOrderLimitText() {
    // Get the ymq cart order-limit errors
    const orderLimitErrors = ymqB2b.cart_ol_error;

    if (!orderLimitErrors || orderLimitErrors.length == 0) return;

    orderLimitErrors.forEach((errorList) => {
        errorList.items.forEach((error) => {
            // find the tr with the id data attribute
            const tr = $(`tr[data-idth_do="${error.item.id}"]`);
            const itemMeta = $(tr).find(".product-item-meta");

            // add a span with the error message to the meta
            $(itemMeta).append(`<span class="ymq-b2b-order-limit-error">${errorList.errors[0]}</span>`);
        });
    });
}
