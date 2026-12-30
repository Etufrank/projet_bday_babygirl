const LETTER_PARAGRAPHS = [
    "Joyeux anniversaire, mon amour. Avant tout, je rends grâce à Dieu pour ta vie, pour ta lumière, et pour le cadeau immense que tu es pour moi. Je prie pour qu'Il garde ton cœur en paix, qu'Il bénisse chacun de tes pas et qu'Il continue de guider notre histoire.",
    "J'ai relu tout ce que j'avais écrit dans mon long message pour toi, et même si les mots y étaient parfois maladroits ou décousus, la vérité reste la même : je te demande pardon pour mes impulsions, pour ma brutalité dans certains échanges, et pour t'avoir parfois fait sentir que tu n'étais pas assez écoutée ou prise pour acquise.",
    "Tu es d'une rareté que je ne sais même pas mesurer. Ta sagesse, ta foi, ta douceur, ton sourire et tout ce que tu es font de toi la personne que je veux honorer chaque jour, pas seulement dans les mots, mais dans mes actes.",
    "Je veux guérir de mes défauts, tuer mon ego, apprendre à communiquer vraiment avec toi et te redonner cette paix et ces papillons que tu mérites. Quoi qu'on ait traversé cette année, je ne veux pas abandonner nous deux : je choisis de réparer, de grandir à ton rythme et de rester à tes côtés.",
    "Je tiens vraiment à toi, Maya, et je ne veux pas que tu oublies à quel point je t'aime. C'est le dernier anniversaire qu'on passera avec des complications et des restrictions comme ce qu'on endure actuellement. Rester avec moi, je te le garantis, sera l'une des meilleures décisions de ta vie, parce que je n'abandonnerai jamais nous deux, et parce que je crois profondément que Dieu voudrait ça aussi.",
    "Sache aussi que je t'attendrai toujours, quoi qu'il arrive, et que tu pourras toujours compter sur moi dans tout, sans exception. Pour notre amour : L'amour est patient, il est plein de bonté, il excuse tout, il croit tout, il espère tout, il supporte tout (1 Corinthiens 13:4 à 7). Et pour ton anniversaire : Que l'Éternel te bénisse et qu'il te garde, qu'il fasse luire sa face sur toi et qu'il t'accorde sa grâce, qu'il tourne sa face vers toi et qu'il te donne la paix (Nombres 6:24 à 26).",
    "Ce petit mot est aussi suivi d'un vrai cadeau physique pour toi. Je ne sais pas encore si tu l'as déjà entre les mains en lisant cette lettre ou si tu le recevras un peu plus tard dans la semaine, mais sache qu'il vient du cœur. Je t'aime énormément. Passe une très belle journée, toute douce, loin du stress et de la fatigue. Merci d'être toi, mon amour."
];

const LETTER_PHOTOS = [
    { src: "assets/img/pics_w_letter_1.jpg", caption: "I found in you my other half.", rot: "-2.5deg" },
    { src: "assets/img/pics_w_letter_2.jpg", caption: "In your eyes, I found home.", rot: "2deg" },
    { src: "assets/img/pics_w_letter_3.jpg", caption: "Every path I took led me to you.", rot: "-1.8deg" },
    { src: "assets/img/pics_w_letter_4.jpg", caption: "Happy Birthday to the only one I can call Love.", rot: "2.4deg" }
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