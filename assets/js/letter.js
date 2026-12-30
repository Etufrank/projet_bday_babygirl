const LETTER_PARAGRAPHS = [
    "Joyeux anniversaire, mon amour. Avant tout, je rends grâce à Dieu pour ta vie, pour ta lumière, et pour le cadeau immense que tu es pour moi. Je prie pour qu'Il garde ton cœur en paix, qu'Il bénisse chacun de tes pas et qu'Il continue de guider notre histoire.",
    "J'ai relu tout ce que j'avais écrit dans mon long message pour toi, et même si les mots y étaient parfois maladroits ou décousus, la vérité reste la même : je te demande pardon pour mes impulsions, pour ma brutalité dans certains échanges, et pour t'avoir parfois fait sentir que tu n'étais pas assez écoutée ou prise pour acquise.",
    "Tu es d'une rareté que je ne sais même pas mesurer. Ta sagesse, ta foi, ta douceur, ton sourire et tout ce que tu es font de toi la personne que je veux honorer chaque jour — pas seulement dans les mots, mais dans mes actes.",
    "Je veux guérir de mes défauts, tuer mon ego, apprendre à communiquer vraiment avec toi et te redonner cette paix et ces papillons que tu mérites. Quoi qu'on ait traversé cette année, je ne veux pas abandonner nous deux : je choisis de réparer, de grandir à ton rythme et de rester à tes côtés.",
    "En ce jour qui t'appartient, je te souhaite une année douce, lumineuse, remplie de joie, de projets qu'on réalisera ensemble et de la présence de Dieu. Je veux aussi que ce soit ton dernier anniversaire avec des complications et des restrictions comme ce qu'on endure actuellement. Merci d'être toi, Maya."
];

const LETTER_PHOTOS = [
    { src: "assets/img/pics_w_letter_1.jpg", caption: "I saw in you my other half", rot: "-2.5deg" },
    { src: "assets/img/pics_w_letter_2.jpg", caption: "My favorite smile", rot: "2deg" },
    { src: "assets/img/pics_w_letter_3.jpg", caption: "Just 2 kids trying to love each other", rot: "-1.8deg" },
    { src: "assets/img/pics_w_letter_4.jpg", caption: "I want you until the end of time", rot: "2.4deg" }
];

const LETTER_SIGNATURE = "Avec tout mon amour, Frank";

export function initLetter() {
    const body = document.getElementById("letterBody");
    const sig = document.getElementById("letterSignature");

    if (!body || body.dataset.ready === "true") return;

    LETTER_PARAGRAPHS.forEach((text, i) => {
        const p = document.createElement("p");
        p.textContent = text;
        body.appendChild(p);

        if (LETTER_PHOTOS[i]) {
            const fig = document.createElement("figure");
            fig.className = "polaroid";
            fig.style.setProperty("--rot", LETTER_PHOTOS[i].rot);

            const img = document.createElement("img");
            img.src = LETTER_PHOTOS[i].src;
            img.alt = LETTER_PHOTOS[i].caption;
            img.loading = "lazy";

            const cap = document.createElement("figcaption");
            cap.textContent = LETTER_PHOTOS[i].caption;

            fig.appendChild(img);
            fig.appendChild(cap);
            body.appendChild(fig);
        }
    });

    if (sig) sig.textContent = LETTER_SIGNATURE;
    body.dataset.ready = "true";
}