const addressForm = document.querySelector("#address-form");
const addressSection = document.querySelector("#address-section");
const paymentSection = document.querySelector("#payment-section");
const confirmationSection = document.querySelector("#confirmation-section");
const placeOrderBtn = document.querySelector("#place-order-btn");
const cardDetails = document.querySelector("#card-details");
const steps = document.querySelectorAll(".checkout-steps .step");

updateCartCount();

function goToStep(stepNumber) {
  document.querySelectorAll(".checkout-section").forEach((sec) => sec.classList.remove("active"));
  steps.forEach((step) => step.classList.remove("active"));

  if (stepNumber === 1) addressSection.classList.add("active");
  if (stepNumber === 2) paymentSection.classList.add("active");
  if (stepNumber === 3) confirmationSection.classList.add("active");

  steps[stepNumber - 1].classList.add("active");
}

addressForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const address = {
    fullname: document.querySelector("#fullname").value,
    phone: document.querySelector("#phone").value,
    addressLine: document.querySelector("#addressLine").value,
    city: document.querySelector("#city").value,
    state: document.querySelector("#state").value,
    pincode: document.querySelector("#pincode").value,
  };

  sessionStorage.setItem("deliveryAddress", JSON.stringify(address));
   renderOrderSummary(); 
  goToStep(2);
});

document.querySelectorAll('input[name="payment"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    cardDetails.style.display =
      radio.value === "credit" || radio.value === "debit" ? "flex" : "none";
  });
});

placeOrderBtn.addEventListener("click", () => {
  const selectedPayment = document.querySelector('input[name="payment"]:checked');
  if (!selectedPayment) {
    alert("Please select a payment method");
    return;
  }

  const paymentLabels = {
    phonepay: "PhonePe / UPI",
    cod: "Cash on Delivery",
    credit: "Credit Card",
    debit: "Debit Card",
  };

  const address = JSON.parse(sessionStorage.getItem("deliveryAddress"));
  const cart = JSON.parse(sessionStorage.getItem("cart")) || [];
  const total = cart.reduce((sum, item) => sum + parseFloat(item.price.replace("$", "")) * item.quantity, 0);
  const orderId = "ORD" + Math.floor(100000 + Math.random() * 900000);

  document.querySelector("#confirm-order-id").textContent = orderId;
  document.querySelector("#confirm-name").textContent = address.fullname;
  document.querySelector("#confirm-address").textContent =
    `${address.addressLine}, ${address.city}, ${address.state} - ${address.pincode}`;
  document.querySelector("#confirm-payment").textContent = paymentLabels[selectedPayment.value];
  document.querySelector("#confirm-total").textContent = `$${total.toFixed(2)}`;

  sessionStorage.removeItem("cart");
  updateCartCount();
  goToStep(3);
});

// placeOrderBtn.addEventListener("click", () => {
//   const selectedPayment = document.querySelector('input[name="payment"]:checked');
//   if (!selectedPayment) {
//     alert("Please select a payment method");
//     return;
//   }

//   const cart = JSON.parse(sessionStorage.getItem("cart")) || [];
//   const total = cart.reduce((sum, item) => sum + parseFloat(item.price.replace("$", "")) * item.quantity, 0);
//   const orderId = "ORD" + Math.floor(100000 + Math.random() * 900000);

//   // ...existing address/payment label lookups...

//   document.querySelector("#confirm-order-id").textContent = orderId;
//   document.querySelector("#confirm-total").textContent = `$${total.toFixed(2)}`;

//   sessionStorage.removeItem("cart");
//   updateCartCount();
//   goToStep(3);
// });

function updateCartCount() {
  const cart = JSON.parse(sessionStorage.getItem("cart")) || [];
  const countEl = document.querySelector(".cart-item-count");
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (totalCount > 0) {
    countEl.textContent = totalCount;
    countEl.style.display = "block";
  } else {
    countEl.style.display = "none";
  }
}

function renderOrderSummary() {
  const cart = JSON.parse(sessionStorage.getItem("cart")) || [];
  const summaryEl = document.querySelector("#order-summary");

  let subtotal = 0;
  let itemsHtml = "";

  cart.forEach((item) => {
    const itemTotal = parseFloat(item.price.replace("$", "")) * item.quantity;
    subtotal += itemTotal;
    itemsHtml += `
      <div class="summary-item">
        <span>${item.title} (${item.size}, ${item.color}) x${item.quantity}</span>
        <span>$${itemTotal.toFixed(2)}</span>
      </div>`;
  });

  summaryEl.innerHTML = `
    ${itemsHtml}
    <div class="summary-total">
      <span>Grand Total</span>
      <span>$${subtotal.toFixed(2)}</span>
    </div>`;
}