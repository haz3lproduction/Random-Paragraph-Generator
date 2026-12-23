
const paragraphs = [
    "Technology has changed the way people live, work and communicate. Today, people can connect with others across the world within seconds using the internet.",

    "Education is one of the most powerful tools in the world. It helps people develop knowledge, discover their talents and create better opportunities for the future.",

    "Adventure makes life exciting. Exploring new places, meeting different people and experiencing different cultures can create unforgettable memories.",

    "Success does not happen overnight. It requires patience, determination and hard work. Every small step brings us closer to achieving our dreams.",

    "Nature is beautiful and full of wonders. From tall mountains to flowing rivers, the natural world reminds us how amazing our planet really is.",

    "Reading books is a wonderful habit. It improves vocabulary, develops imagination and allows people to explore new ideas and perspectives."
];

function generateParagraph() {
    const randomIndex = Math.floor(Math.random() * paragraphs.length);

    document.getElementById("paragraph").textContent =
        paragraphs[randomIndex];
}
