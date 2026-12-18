
const order = JSON.parse(
    localStorage.getItem("quickbiteOrder") || "null"
);

if (!order) {
    alert("No order details found. Please place an order first.");
    window.location.href = "index.html";
} else {

    document.getElementById("success-order-id").textContent = order.orderId;

    document.getElementById("success-customer-name").textContent =
        order.customerName;

    document.getElementById("success-address").textContent =
        order.customerAddress;

    document.getElementById("success-payment").textContent =
        order.paymentMethod;

    const itemsContainer = document.getElementById("success-items");

    itemsContainer.innerHTML = "";

    order.items.forEach((item) => {

        const itemElement = document.createElement("div");
        itemElement.className = "success-item";

        const name = document.createElement("span");
        name.textContent = `${item.name} × ${item.quantity}`;

        const price = document.createElement("strong");
        price.textContent = `₹${item.price * item.quantity}`;

        itemElement.appendChild(name);
        itemElement.appendChild(price);

        itemsContainer.appendChild(itemElement);
    });

    document.getElementById("success-total").textContent = order.total;
}
