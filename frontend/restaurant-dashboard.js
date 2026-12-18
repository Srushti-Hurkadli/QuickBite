const restaurant = JSON.parse(
    localStorage.getItem("quickbiteRestaurant") || "null"
);

const API = "http://localhost:8080/api/food-items";
const ORDER_API = "http://localhost:8080/api/orders";

const restaurantName = document.getElementById("restaurant-name");
const foodList = document.getElementById("food-list");
const foodForm = document.getElementById("food-form");

if (!restaurant) {
    window.location.href = "restaurant-login.html";
} else {
    restaurantName.textContent = restaurant.restaurantName;
    loadFoodItems();
    loadOrders();
}

async function loadFoodItems() {
    try {
        const response = await fetch(
            `${API}/restaurant/${restaurant.id}`
        );

        const foods = await response.json();

        document.getElementById("total-food").textContent = foods.length;
        document.getElementById("available-food").textContent =
            foods.filter(food => food.available).length;
        document.getElementById("unavailable-food").textContent =
            foods.filter(food => !food.available).length;

        foodList.innerHTML = "";

        foods.forEach(food => {
            foodList.innerHTML += `
                <div class="food-card">
                ${food.imageUrl ? `<img src="${food.imageUrl}" alt="${food.foodName}" class="food-image">` : ""}
                    <h3>${food.foodName}</h3>
                    <p>${food.description || ""}</p>
                    <p>₹${food.price}</p>
                    <p>${food.category}</p>
                    <p>${food.available ? "Available" : "Unavailable"}</p>

                    <button onclick="editFood(${food.id})">Edit</button>
                    <button onclick="toggleAvailability(${food.id}, ${!food.available})">
                        ${food.available ? "Disable" : "Enable"}
                    </button>
                    <button onclick="deleteFood(${food.id})">Delete</button>
                </div>
            `;
        });

        if (foods.length === 0) {
            foodList.textContent = "No food items added yet.";
        }

    } catch (error) {
        foodList.textContent = "Unable to load menu.";
        console.error(error);
    }
}

foodForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const food = {
        foodName: document.getElementById("food-name").value,
        description: document.getElementById("food-description").value,
        price: Number(document.getElementById("food-price").value),
        category: document.getElementById("food-category").value,
        imageUrl: document.getElementById("food-image").value,
        available: true
    };

    try {
        const response = await fetch(
            `${API}/restaurant/${restaurant.id}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(food)
            }
        );

        if (!response.ok) throw new Error("Could not add food item");

        foodForm.reset();
        await loadFoodItems();

        alert("Food item added successfully!");

    } catch (error) {
        alert(error.message);
    }
});

async function editFood(id) {
    try {
        const response = await fetch(`${API}/${id}`);

        if (!response.ok) {
            throw new Error("Could not load food details");
        }

        const food = await response.json();

        document.getElementById("edit-food-id").value = food.id;
        document.getElementById("edit-food-name").value = food.foodName;
        document.getElementById("edit-food-description").value = food.description || "";
        document.getElementById("edit-food-price").value = food.price;
        document.getElementById("edit-food-category").value = food.category;
        document.getElementById("edit-food-image").value = food.imageUrl || "";

        const editSection = document.getElementById("edit-food-section");
        editSection.style.display = "block";
        editSection.scrollIntoView({ behavior: "smooth" });

    } catch (error) {
        alert(error.message);
    }
}

document.getElementById("edit-food-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const id = document.getElementById("edit-food-id").value;

    const updatedFood = {
        foodName: document.getElementById("edit-food-name").value,
        description: document.getElementById("edit-food-description").value,
        price: Number(document.getElementById("edit-food-price").value),
        category: document.getElementById("edit-food-category").value,
        imageUrl: document.getElementById("edit-food-image").value
    };

    try {
        const response = await fetch(
            `${API}/${id}/restaurant/${restaurant.id}`,
            {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updatedFood)
            }
        );

        if (!response.ok) throw new Error("Could not update food item");

        document.getElementById("edit-food-section").style.display = "none";

        await loadFoodItems();
        alert("Food item updated successfully!");

    } catch (error) {
        alert(error.message);
    }
});

document.getElementById("cancel-edit").addEventListener("click", function() {
    document.getElementById("edit-food-section").style.display = "none";
});

async function toggleAvailability(id, available) {
    try {
        const response = await fetch(
            `${API}/${id}/restaurant/${restaurant.id}/availability`,
            {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(available)
            }
        );

        if (!response.ok) throw new Error("Could not update availability");

        await loadFoodItems();

    } catch (error) {
        alert(error.message);
    }
}

async function deleteFood(id) {
    if (!confirm("Are you sure you want to delete this food item?")) return;

    try {
        const response = await fetch(
            `${API}/${id}/restaurant/${restaurant.id}`,
            { method: "DELETE" }
        );

        if (!response.ok) throw new Error("Could not delete food item");

        await loadFoodItems();
        alert("Food item deleted!");

    } catch (error) {
        alert(error.message);
    }
}

document.getElementById("logout-btn").addEventListener("click", function() {
    localStorage.removeItem("quickbiteRestaurant");
    window.location.href = "restaurant-login.html";
});


async function loadOrders() {
    const ordersList = document.getElementById("orders-list");

    try {
        const response = await fetch(
            `${ORDER_API}/restaurant/${restaurant.id}`
        );

        if (!response.ok) throw new Error("Unable to load orders");

        const orders = await response.json();

        ordersList.innerHTML = "";

        if (orders.length === 0) {
            ordersList.textContent = "No orders received yet.";
            return;
        }

        orders.forEach(order => {
            const orderCard = document.createElement("div");
            orderCard.className = "food-card";

            const items = order.orderItems.map(item =>
                `${item.foodItem.foodName} × ${item.quantity}`
            ).join(", ");

            orderCard.innerHTML = `
                <h3>Order #${order.id}</h3>
                <p>Customer: ${order.customer.fullName}</p>
                <p>Items: ${items}</p>
                <p>Amount: ₹${order.totalAmount}</p>
                <p>Payment: ${order.paymentMethod}</p>
                <p>Status: <strong>${order.orderStatus}</strong></p>

                <select class="order-status">
                    <option value="PLACED">Placed</option>
                    <option value="PREPARING">Preparing</option>
                    <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                    <option value="DELIVERED">Delivered</option>
                </select>

                <button class="update-order-btn">Update Status</button>
            `;

            const statusSelect = orderCard.querySelector(".order-status");
            statusSelect.value = order.orderStatus;

            orderCard.querySelector(".update-order-btn")
                .addEventListener("click", async () => {
                    await updateOrderStatus(order.id, statusSelect.value);
                });

            ordersList.appendChild(orderCard);
        });

    } catch (error) {
        ordersList.textContent = "Unable to load orders.";
        console.error(error);
    }
}

async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch(
            `${ORDER_API}/${orderId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(status)
            }
        );

        if (!response.ok) throw new Error("Could not update order status");

        alert("Order status updated successfully!");
        loadOrders();

    } catch (error) {
        alert(error.message);
    }
}
