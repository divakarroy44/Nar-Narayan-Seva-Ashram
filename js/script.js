// Nar Narayan Seva Ashram Website
console.log("Website Loaded Successfully");

function changeLanguage(){
    alert("Language option will be added soon!");
}

const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector("nav ul");

menuToggle.addEventListener("click", function () {
    navMenu.classList.toggle("active");
});
// Scroll To Top Button

const topBtn = document.getElementById("topBtn");

window.addEventListener("scroll", function () {

    if (window.scrollY > 300) {
        topBtn.style.display = "block";
    } else {
        topBtn.style.display = "none";
    }

});

topBtn.addEventListener("click", function () {

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});
const hero = document.querySelector(".hero");

const heroImages = [
    "images/hero1.jpg",
    "images/hero2.jpg",
    "images/hero3.jpg"
];

let currentImage = 0;

function changeHeroImage() {

    hero.style.backgroundImage =
        `linear-gradient(rgba(0,0,0,.65), rgba(0,0,0,.45)),
        url("${heroImages[currentImage]}")`;

    currentImage++;

    if (currentImage >= heroImages.length) {
        currentImage = 0;
    }
}

changeHeroImage();
setInterval(changeHeroImage, 4000);
window.addEventListener("load", function(){

    setTimeout(function(){

        document.getElementById("loader").style.display = "none";

    },1500);

});
document.getElementById("year").textContent = new Date().getFullYear();