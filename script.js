const productcontainer = document.querySelector(".product-list");
const isproductdetailpage = document.querySelector(".product-detail");
const isCartPage = document.querySelector(".cart");

updateCartCount();

if (productcontainer) {
  displayproduct();
} else if (isproductdetailpage) {
  displayProductDetail();
} else if (isCartPage) {
  displayCart();
  document.querySelector(".cart-total .btn").addEventListener("click",()=>{
    window.location.href = "checkout.html";
  })
}

function displayproduct() {
  products.forEach((product) => {
    const productcard = document.createElement("div");
    productcard.classList.add("product-card");
    productcard.innerHTML = `
            <div class="img-box">
                <img src="${product.colors[0].mainImage}"/>
            </div> 
            <h2 class="title">${product.title}</h2>
            <span class="price">${product.price}</span>
            `;

    productcontainer.appendChild(productcard);

    const imgBox = productcard.querySelector(".img-box");
    imgBox.addEventListener("click", () => {
      sessionStorage.setItem("selectedproduct", JSON.stringify(product));
      window.location.href = "product-detail.html";
    });
  });
}
function displayProductDetail() {
  const productData = JSON.parse(sessionStorage.getItem("selectedproduct"));

  const titleE1 = document.querySelector(".title");
  const priceE1 = document.querySelector(".price");
  const descriptionE1 = document.querySelector(".description");
  const mainImageContainer = document.querySelector(".main-image");
  const thumbnailContainer = document.querySelector(".thumbnail-list");
  const colorContainer = document.querySelector(".color-option");
  const sizeContainer = document.querySelector(".size-option");
  const addToCartBtn = document.querySelector("#add-cart-btn");

  let selectedColor = productData.colors[0];
  let selectedSize = selectedColor.sizes[0];

  function updateProductToDisplay(colorData) {
    if (!colorData.sizes.includes(selectedSize)) {
      selectedSize = colorData.sizes[0];
    }

    mainImageContainer.innerHTML = `<img src="${colorData.mainImage}">`;

    thumbnailContainer.innerHTML = "";
    const allThumbnails = [colorData.mainImage].concat(
      colorData.thumbnails.slice(0, 3)
    );
    allThumbnails.forEach((thumb) => {
      const img = document.createElement("img");
      img.src = thumb;

      thumbnailContainer.appendChild(img);

      img.addEventListener("click", () => {
        mainImageContainer.innerHTML = `<img src="${thumb}">`;
      });
    });

    colorContainer.innerHTML = "";
    productData.colors.forEach((color) => {
      const img = document.createElement("img");
      img.src = color.mainImage;
      if (color.name === colorData.name) img.classList.add("selected");

      colorContainer.appendChild(img);

      img.addEventListener("click", () => {
        selectedColor = color;
        updateProductToDisplay(color);
      });
    });

    sizeContainer.innerHTML = "";
    colorData.sizes.forEach((size) => {
      const btn = document.createElement("button");
      btn.textContent = size;
      if (size === selectedSize) btn.classList.add("selected");

      sizeContainer.appendChild(btn);

      btn.addEventListener("click", () => {
        document
          .querySelectorAll(".size-option button")
          .forEach((e1) => e1.classList.remove("selected"));
        btn.classList.add("selected");
        selectedSize = size;
      });
    });
  }

  titleE1.textContent = productData.title;
  priceE1.textContent = productData.price;
  descriptionE1.textContent = productData.description;

  updateProductToDisplay(selectedColor);

  addToCartBtn.addEventListener("click", () => {
    addToCart(productData, selectedColor, selectedSize);
  });
}

function addToCart(product, color, size) {
  let cart = JSON.parse(sessionStorage.getItem("cart")) || [];

  const existingItem = cart.find(
    (item) =>
      item.id === product.id && item.color === color.name && item.size === size
  );

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: color.mainImage,
      color: color.name,
      size: size,
      quantity: 1,
    });
  }
  sessionStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
} 

function displayCart() {
  const cart = JSON.parse(sessionStorage.getItem("cart")) || [];

  const cartItemsContainer = document.querySelector(".cart-items");
  const subtotalE1 = document.querySelector(".subtotal");
  const grandTotalE1 = document.querySelector(".grand-total");

  cartItemsContainer.innerHTML = "";

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = "<p>Your cart is empty.</p>";
    subtotalE1.textContent = "$0";
    grandTotalE1.textContent = "$0";
    return;
  }
  let subtotal = 0;

  cart.forEach((item, index) => {
    const itemTotal = parseFloat(item.price.replace("$", "")) * item.quantity;
    subtotal += itemTotal;

    const cartItem = document.createElement("div");
    cartItem.classList.add("cart-item");
    cartItem.innerHTML = `
             <div class="product">
                    <img src='${item.image}'>
                    <div class="item-detail">
                        <p>${item.title}</p>
                        <div class="size-color-box">
                            <span class="size">${item.size}</span>
                            <span class="color">${item.color}</span>
                        </div>
                    </div>
                </div>
                <span class="price">${item.price}</span>
                <div class="quantity"><input type='number'value='${item.quantity}' min="1" data-index='${index}'></div>
                <span class="total-price">${itemTotal}</span>
                <button class="remove" data-index='${index}'><i class="ri-close-large-line"></i></button>
                `;

    cartItemsContainer.appendChild(cartItem);
  });

  subtotalE1.textContent = `$${subtotal.toFixed(2)}`;
  grandTotalE1.textContent = `$${subtotal.toFixed(2)}`;

  removeCartItem();
  updateCartQuantity();
}

function removeCartItem() {
  document.querySelectorAll(".remove").forEach((button) => {
    button.addEventListener("click", function () {
      let cart = JSON.parse(sessionStorage.getItem("cart")) || [];
      const index = this.getAttribute("data-index");
      cart.splice(index, 1);
      sessionStorage.setItem("cart", JSON.stringify(cart));
      displayCart();
    });
  });
}

function updateCartQuantity() {
  document.querySelectorAll(".quantity input").forEach((input) => {
    input.addEventListener("change", function () {
      let cart = JSON.parse(sessionStorage.getItem("cart")) || [];
      const index = this.getAttribute("data-index");
      cart[index].quantity = parseInt(this.value);
      sessionStorage.setItem("cart", JSON.stringify(cart));
      displayCart();
    });
  });
}

function updateCartCount(){
  const cart = JSON.parse(sessionStorage.getItem("cart")) || [];
  const countE1 = document.querySelector(".cart-item-count");

  const totalCount = cart.reduce((sum,item) => sum + item.quantity,0);

  if(totalCount > 0){
    countE1.textContent=totalCount;
    countE1.style.display = "block";
  }else{
    countE1.style.display = "none";
  }
}


