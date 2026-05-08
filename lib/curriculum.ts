// ─────────────────────────────────────────────────────────────
// Curriculum McuLab : modules → leçons → exercices
// Chaque leçon est conçue avec les blocs pédagogiques imposés :
//   simple, profond, exemple, erreur fréquente, astuce,
//   exercice (corrigé), lien vers la suite, et lien McuScript.
// ─────────────────────────────────────────────────────────────

export type ExerciseKind = "mcq" | "fill" | "match" | "trace" | "translate"

export type Exercise =
  | {
      id: string
      kind: "mcq"
      prompt: string
      options: string[]
      answer: number // index de la bonne réponse
      explanation: string
      xp: number
    }
  | {
      id: string
      kind: "fill"
      prompt: string
      // Le texte contient "___" à compléter, dans l'ordre.
      template: string
      blanks: string[] // réponses acceptées (insensible à la casse, espace)
      explanation: string
      xp: number
    }
  | {
      id: string
      kind: "match"
      prompt: string
      pairs: { left: string; right: string }[]
      explanation: string
      xp: number
    }
  | {
      id: string
      kind: "trace"
      prompt: string
      code: string
      // L'apprenant doit deviner la valeur finale d'un registre.
      register: string
      expected: number
      explanation: string
      xp: number
    }
  | {
      id: string
      kind: "translate"
      prompt: string
      pseudo: string
      // Plusieurs solutions ASM acceptées (normalisation : minuscules,
      // espaces réduits, virgules autour). Au moins une doit matcher.
      solutions: string[]
      hint: string
      explanation: string
      xp: number
    }

export interface LessonBlock {
  simple: string
  deep: string
  example: { code: string; explain: string }
  pitfall: string
  tip: string
  next: string
  mcuLink: string
}

export interface Lesson {
  slug: string
  title: string
  summary: string
  estMin: number
  blocks: LessonBlock
  exercises: Exercise[]
}

export interface Module {
  slug: string
  title: string
  tagline: string
  icon: string // nom lucide
  lessons: Lesson[]
}

// ─────────────────────────────────────────────────────────────
//  MODULE 1 — FONDATIONS
// ─────────────────────────────────────────────────────────────
const m1: Module = {
  slug: "fondations",
  title: "Fondations",
  tagline: "Pourquoi l'assembleur, et comment penser comme une machine.",
  icon: "Cpu",
  lessons: [
    {
      slug: "intro-asm",
      title: "Qu'est-ce que l'assembleur ?",
      summary: "Le langage le plus proche du métal, lisible par un humain.",
      estMin: 6,
      blocks: {
        simple:
          "L'assembleur est un langage texte qui correspond presque ligne à ligne au code machine binaire exécuté par le processeur. Chaque instruction (mov, add, jmp…) est une opération réelle du CPU.",
        deep:
          "Un programme C ou Rust est traduit par le compilateur en une suite d'instructions assembleur, puis assemblées en octets que le CPU décode. Apprendre l'ASM, c'est lire la sortie du compilateur, comprendre les optimisations, et savoir produire ce que LLVM produit. Pour concevoir un langage, il faut savoir ce que l'on génère en sortie.",
        example: {
          code: "; ajoute 3 + 4 et place le résultat dans EAX\nMOV EAX, 3\nADD EAX, 4   ; EAX = 7",
          explain:
            "Deux instructions, deux opérations CPU réelles. Aucune magie : le registre EAX est un emplacement de stockage interne au processeur.",
        },
        pitfall:
          "Croire que l'ASM est universel. Chaque architecture (x86, ARM, RISC-V, AVR) a son propre jeu d'instructions. McuScript devra cibler plusieurs jeux via LLVM.",
        tip: "Avant d'écrire du code, dessine toujours l'état mental : registres, mémoire, pile. La machine n'a pas d'imagination.",
        next: "On regarde maintenant POURQUOI apprendre l'ASM est stratégique pour ton projet de langage.",
        mcuLink:
          "Ton compilateur McuScript produira (via LLVM) du code machine. Connaître l'ASM cible te permet de prévoir le coût réel de chaque construction du langage.",
      },
      exercises: [
        {
          id: "intro-q1",
          kind: "mcq",
          prompt: "Quelle est la relation principale entre assembleur et code machine ?",
          options: [
            "Aucune, ce sont deux choses différentes.",
            "L'assembleur est une représentation textuelle 1-pour-1 du code machine.",
            "L'assembleur s'exécute dans une machine virtuelle au-dessus du code machine.",
            "Le code machine est généré à partir du C, jamais de l'ASM.",
          ],
          answer: 1,
          explanation:
            "Chaque mnémonique ASM correspond à une (ou très peu d') instructions binaires du CPU. C'est pour cela qu'on appelle l'ASM un langage de bas niveau.",
          xp: 10,
        },
        {
          id: "intro-q2",
          kind: "mcq",
          prompt: "Pourquoi est-ce utile pour concevoir un langage de programmation ?",
          options: [
            "Parce que c'est obligatoire dans LLVM.",
            "Parce que la sortie finale d'un compilateur est du code machine — savoir le lire/écrire guide les choix du langage.",
            "Parce qu'on programme directement les microcontrôleurs en LLVM IR.",
            "Parce que Python génère de l'assembleur.",
          ],
          answer: 1,
          explanation:
            "Concevoir un langage sans comprendre la cible, c'est concevoir à l'aveugle. Chaque feature a un coût en instructions, registres, et accès mémoire.",
          xp: 10,
        },
      ],
    },
    {
      slug: "pourquoi-asm",
      title: "Pourquoi apprendre l'ASM aujourd'hui ?",
      summary: "Trois raisons stratégiques pour McuScript.",
      estMin: 5,
      blocks: {
        simple:
          "L'ASM ne sert plus à écrire des applications complètes, mais à comprendre, optimiser, déboguer, et concevoir des outils bas niveau (compilateurs, runtimes, drivers, firmware).",
        deep:
          "Trois axes : (1) Comprendre — tu vois ce que la machine fait vraiment ; (2) Construire — tu peux écrire un backend de compilateur ; (3) Optimiser — tu sais quel code tu veux produire. Pour McuScript, c'est le socle qui te permet de définir un IR cohérent et un backend efficace.",
        example: {
          code: "; même boucle, deux écritures\n; — naïve\nmov ecx, 0\n.L1:\n  cmp ecx, 10\n  jge .end\n  inc ecx\n  jmp .L1\n.end:\n; — optimisée (compteur descendant)\nmov ecx, 10\n.L2:\n  dec ecx\n  jnz .L2",
          explain:
            "Compter à zéro élimine une instruction (pas de cmp). Un compilateur le fait pour toi — mais si tu conçois le compilateur, c'est toi qui dois le faire.",
        },
        pitfall:
          "Penser que l'ASM est obsolète. Au contraire : embarqué, sécurité, performance, compilation — tous ces domaines en dépendent.",
        tip: "Note dans un carnet, à chaque leçon, comment tu pourrais utiliser cette idée dans McuScript. Cela transforme la théorie en projet.",
        next: "On dessine le modèle mental de la machine : CPU, mémoire, pile.",
        mcuLink:
          "Sur microcontrôleur, chaque cycle compte. Connaître l'ASM te permet de garantir que ton langage ne génère pas de code lourd.",
      },
      exercises: [
        {
          id: "why-q1",
          kind: "mcq",
          prompt: "Pour McuScript, lequel de ces bénéfices est le plus pertinent ?",
          options: [
            "Écrire toute la stdlib en ASM.",
            "Concevoir un IR adapté à ce que la cible peut réellement exécuter efficacement.",
            "Forcer les utilisateurs à écrire de l'ASM dans leur code.",
            "Remplacer LLVM par de l'ASM manuel.",
          ],
          answer: 1,
          explanation:
            "Un bon IR reflète les capacités réelles du matériel. Sans connaissance ASM, l'IR devient soit trop abstrait, soit trop lourd à abaisser.",
          xp: 10,
        },
      ],
    },
    {
      slug: "modele-machine",
      title: "Le modèle mental de la machine",
      summary: "CPU + Registres + Mémoire + Pile = univers de l'ASM.",
      estMin: 7,
      blocks: {
        simple:
          "Une machine d'exécution se résume à : un CPU qui exécute des instructions, des registres pour stocker temporairement des valeurs, une mémoire (RAM) pour stocker beaucoup de données, et une pile pour gérer les appels de fonctions.",
        deep:
          "Le CPU lit une instruction depuis la mémoire (pointée par RIP/PC), la décode, l'exécute, et avance. Les registres sont rapides mais peu nombreux ; la RAM est vaste mais lente. La pile est une zone de RAM organisée en LIFO. Tout langage compilé doit choisir : que met-on dans les registres ? Que met-on en pile ? Quand écrit-on en mémoire ?",
        example: {
          code: "[Mémoire RAM]   →   [Cache]   →   [Registres]   →   [ALU]\n         ↑                                ↓\n         └──────── Pile (zone RAM) ─────────┘",
          explain:
            "Plus on est proche de l'ALU (l'unité de calcul), plus c'est rapide. L'art du compilateur : garder les valeurs chaudes dans les registres.",
        },
        pitfall:
          "Confondre 'variable' et 'registre'. Une variable C est une abstraction. Le compilateur décide : registre, pile, ou heap.",
        tip: "Quand tu lis de l'ASM, dessine la table des registres et la pile sur papier. Mets à jour à chaque instruction. C'est le geste fondamental du débogage.",
        next: "On entre dans l'architecture : que contient un CPU ?",
        mcuLink:
          "Ton McuScript devra décider du 'register allocation' via LLVM. Mais si tu écris un backend artisanal, tu devras le faire toi-même.",
      },
      exercises: [
        {
          id: "model-q1",
          kind: "match",
          prompt: "Associe chaque élément à sa définition.",
          pairs: [
            { left: "Registre", right: "Stockage interne CPU, ultra rapide, peu nombreux" },
            { left: "RAM", right: "Mémoire vive, vaste mais plus lente" },
            { left: "Pile", right: "Zone RAM en LIFO pour appels et locales" },
            { left: "ALU", right: "Unité arithmétique et logique du CPU" },
          ],
          explanation:
            "Cette hiérarchie (registres → cache → RAM) est la base de toutes les décisions d'un compilateur.",
          xp: 15,
        },
      ],
    },
  ],
}

// ─────────────────────────────────────────────────────────────
//  MODULE 2 — ARCHITECTURE & REGISTRES
// ─────────────────────────────────────────────────────────────
const m2: Module = {
  slug: "architecture",
  title: "Architecture & Registres",
  tagline: "Le tableau de bord du processeur.",
  icon: "MemoryStick",
  lessons: [
    {
      slug: "registres",
      title: "Les registres : RAX, RBX, RCX, RDX...",
      summary: "Les variables ultra-rapides du CPU.",
      estMin: 8,
      blocks: {
        simple:
          "Les registres sont des cases mémoire à l'intérieur du CPU. Sur x86-64 : RAX, RBX, RCX, RDX, RSI, RDI, RBP, RSP, R8…R15. Chacun fait 64 bits. Tu peux accéder aux 32 bits bas (EAX), 16 bits (AX), ou 8 bits (AL/AH).",
        deep:
          "Chaque registre a un nom historique (Accumulator, Base, Counter, Data) mais leur usage moderne est défini par les conventions d'appel. RSP pointe le sommet de pile. RIP pointe l'instruction en cours. RFLAGS contient les drapeaux (ZF, SF, CF, OF). Pour ton compilateur : connaître la liste des registres disponibles, c'est connaître ton budget de variables 'gratuites'.",
        example: {
          code: "MOV RAX, 0xCAFEBABE   ; RAX = 0x00000000CAFEBABE\nMOV EAX, 0            ; remet EAX à 0 (et zero-extend → RAX = 0)\nMOV AL, 42            ; modifie seulement les 8 bits bas",
          explain:
            "Écrire dans EAX zéro-étend automatiquement vers RAX (subtilité x86-64). Écrire dans AL ne touche pas le reste. Ces règles influencent la génération de code.",
        },
        pitfall:
          "Penser qu'on a un nombre infini de registres. x86-64 : 16 généraux. ARM : 31 (en plus large). AVR (microcontrôleur) : 32 mais 8 bits. Ton IR doit gérer la pression de registres.",
        tip: "Apprends d'abord 6 registres : RAX (résultat), RDI/RSI/RDX/RCX/R8/R9 (paramètres System V). Le reste vient avec la pratique.",
        next: "Voyons les drapeaux et comment ils transforment le CPU en machine de décision.",
        mcuLink:
          "AVR (Arduino) a 32 registres 8 bits (R0-R31), dont R26-R31 forment des paires X/Y/Z pour les pointeurs. Ton McuScript devra savoir que sur cette cible, manipuler un int32 prend 4 registres.",
      },
      exercises: [
        {
          id: "reg-q1",
          kind: "mcq",
          prompt: "Sur x86-64, quelle taille fait RAX ?",
          options: ["8 bits", "16 bits", "32 bits", "64 bits"],
          answer: 3,
          explanation: "RAX = 64 bits. EAX = 32. AX = 16. AL/AH = 8.",
          xp: 10,
        },
        {
          id: "reg-q2",
          kind: "fill",
          prompt: "Complète : pour mettre la valeur 100 dans RAX, on écrit…",
          template: "___ RAX, ___",
          blanks: ["MOV", "100"],
          explanation: "MOV destination, source. C'est l'instruction la plus utilisée en ASM.",
          xp: 10,
        },
        {
          id: "reg-q3",
          kind: "trace",
          prompt: "Que vaut RAX à la fin ?",
          code: "MOV RAX, 5\nADD RAX, 3\nADD RAX, RAX",
          register: "RAX",
          expected: 16,
          explanation: "5 → +3 = 8 → +8 = 16.",
          xp: 15,
        },
      ],
    },
    {
      slug: "drapeaux",
      title: "Comparaisons et drapeaux (FLAGS)",
      summary: "ZF, SF, CF, OF — comment le CPU décide.",
      estMin: 6,
      blocks: {
        simple:
          "Quand tu fais une comparaison ou une opération, le CPU met à jour des drapeaux : ZF (Zero), SF (Sign), CF (Carry), OF (Overflow). Les sauts conditionnels lisent ces drapeaux.",
        deep:
          "CMP A, B est en fait un SUB A, B qui jette le résultat mais met à jour les flags. ZF=1 si résultat nul (A==B). SF=1 si négatif (A<B en signé). CF=1 si emprunt (A<B en non signé). Ces drapeaux sont l'interface entre arithmétique et contrôle de flux.",
        example: {
          code: "CMP RAX, 10   ; calcule RAX - 10, met à jour les flags\nJE  egal      ; saute si ZF=1 (RAX == 10)\nJL  petit     ; saute si SF≠OF (RAX < 10 signé)\nJB  petit_u   ; saute si CF=1 (RAX < 10 non signé)",
          explain:
            "Une seule comparaison, plusieurs interprétations selon le saut choisi. C'est la magie (et le piège) des drapeaux.",
        },
        pitfall:
          "Confondre saut signé (JL/JG) et non signé (JB/JA). Un bug classique qui produit des comparaisons fausses sur des valeurs > 2^31.",
        tip: "Dans ton IR, sépare les opérations signées/non signées dès le départ : icmp slt vs icmp ult en LLVM. Ne mélange pas.",
        next: "Avec les drapeaux, on peut sauter — c'est le contrôle de flux.",
        mcuLink:
          "Ton langage doit avoir un type bool clair, et des opérateurs qui se traduisent en drapeaux. Réfléchis : == et != sont gratuits, mais < demande de choisir signé/non signé.",
      },
      exercises: [
        {
          id: "flags-q1",
          kind: "mcq",
          prompt: "Que fait CMP RAX, RBX réellement ?",
          options: [
            "Affiche RAX et RBX dans la console.",
            "Calcule RAX - RBX, jette le résultat, met à jour les flags.",
            "Échange RAX et RBX.",
            "Met RAX à zéro si égal.",
          ],
          answer: 1,
          explanation:
            "CMP est exactement SUB sans écriture. Tous les sauts conditionnels lisent les flags qu'il a posés.",
          xp: 10,
        },
        {
          id: "flags-q2",
          kind: "mcq",
          prompt: "Pour comparer deux entiers SIGNÉS et sauter si A < B, on utilise…",
          options: ["JB", "JL", "JC", "JNZ"],
          answer: 1,
          explanation:
            "JL = jump if less (signed). JB = jump if below (unsigned). À ne jamais confondre.",
          xp: 10,
        },
      ],
    },
  ],
}

// ─────────────────────────────────────────────────────────────
//  MODULE 3 — INSTRUCTIONS
// ─────────────────────────────────────────────────────────────
const m3: Module = {
  slug: "instructions",
  title: "Instructions de base",
  tagline: "MOV, ADD, SUB, CMP — le vocabulaire du CPU.",
  icon: "Terminal",
  lessons: [
    {
      slug: "mov",
      title: "MOV — déplacer / charger",
      summary: "L'instruction la plus fréquente. Source → destination.",
      estMin: 5,
      blocks: {
        simple:
          "MOV destination, source. Copie la valeur de source dans destination. Source peut être : un immédiat (constante), un registre, ou une adresse mémoire (entre crochets).",
        deep:
          "MOV ne modifie pas les flags. Il existe trois 'modes d'adressage' essentiels : MOV RAX, 5 (immédiat), MOV RAX, RBX (registre), MOV RAX, [RBX] (mémoire indirecte). Sur x86, on ne peut pas faire MOV [mem], [mem] en une instruction — il faut passer par un registre.",
        example: {
          code: "MOV RAX, 42        ; immédiat\nMOV RBX, RAX       ; registre → registre\nMOV RCX, [RBX]     ; charge depuis l'adresse contenue dans RBX\nMOV [RBX], RAX     ; stocke RAX à l'adresse RBX",
          explain:
            "Ces 4 lignes couvrent 80% du code ASM réel. Tout le reste s'enchaîne autour.",
        },
        pitfall:
          "MOV [RAX], [RBX] est INVALIDE. Il faut deux étapes : MOV RCX, [RBX] puis MOV [RAX], RCX.",
        tip: "Lis [reg] comme '*reg' en C. Les crochets = déréférencement. Cela rend l'ASM beaucoup plus lisible.",
        next: "Maintenant, on calcule : ADD, SUB, INC, DEC.",
        mcuLink:
          "Dans ton IR, prévois des opérations distinctes : load, store, copy. Ne fusionne pas : LLVM ne le fait pas et tu y gagneras en clarté.",
      },
      exercises: [
        {
          id: "mov-q1",
          kind: "translate",
          prompt: "Pseudo-code : a = 7. Écris l'ASM (registre RAX).",
          pseudo: "a = 7",
          solutions: ["mov rax, 7", "mov rax,7"],
          hint: "MOV destination, source.",
          explanation: "MOV RAX, 7 — la constante 7 va dans RAX.",
          xp: 10,
        },
        {
          id: "mov-q2",
          kind: "fill",
          prompt: "Pour copier RAX dans RBX :",
          template: "MOV ___, ___",
          blanks: ["RBX", "RAX"],
          explanation: "Destination en premier, source en second. (Syntaxe Intel.)",
          xp: 10,
        },
        {
          id: "mov-q3",
          kind: "mcq",
          prompt: "Que fait MOV [RBX], RAX ?",
          options: [
            "Met l'adresse de RAX dans RBX.",
            "Stocke la valeur de RAX à l'adresse mémoire pointée par RBX.",
            "Charge la mémoire pointée par RBX dans RAX.",
            "Compare RAX et RBX.",
          ],
          answer: 1,
          explanation: "[RBX] = mémoire à l'adresse RBX. Donc on écrit RAX dedans.",
          xp: 10,
        },
      ],
    },
    {
      slug: "arith",
      title: "ADD, SUB, INC, DEC, MUL, DIV",
      summary: "Le calcul, et les drapeaux qui suivent.",
      estMin: 7,
      blocks: {
        simple:
          "ADD dest, src → dest = dest + src. SUB de même. INC dest → dest++. DEC dest → dest--. MUL/DIV utilisent RAX et RDX implicitement.",
        deep:
          "ADD/SUB/INC/DEC modifient les flags (ZF, SF, CF, OF). MUL fait RDX:RAX = RAX * src (résultat 128 bits). DIV : RDX:RAX / src, quotient dans RAX, reste dans RDX. Avant DIV signée (IDIV), on étend le signe avec CDQ/CQO.",
        example: {
          code: "MOV RAX, 10\nADD RAX, 5    ; RAX = 15\nSUB RAX, 3    ; RAX = 12\nINC RAX       ; RAX = 13\nMOV RBX, 4\nMUL RBX       ; RDX:RAX = 13 * 4 = 52",
          explain:
            "MUL utilise RAX comme opérande implicite. C'est un héritage historique du 8086.",
        },
        pitfall:
          "Oublier que DIV/IDIV plante si RDX n'est pas correctement préparé. Erreur classique : 'Floating point exception' alors que c'est un div par zéro ou un débordement.",
        tip: "Pour multiplier par une puissance de 2, utilise SHL (décalage gauche). C'est gratuit, alors que MUL coûte plusieurs cycles.",
        next: "Avec calcul + drapeaux, on peut maintenant brancher : sauts.",
        mcuLink:
          "Sur AVR 8 bits, MUL n'existe pas sur tous les modèles. Ton compilateur doit prévoir un fallback logiciel. C'est typiquement une 'libgcc' que LLVM appelle.",
      },
      exercises: [
        {
          id: "arith-q1",
          kind: "trace",
          prompt: "Valeur finale de RAX ?",
          code: "MOV RAX, 8\nADD RAX, 4\nSUB RAX, 2\nINC RAX",
          register: "RAX",
          expected: 11,
          explanation: "8 +4 -2 +1 = 11.",
          xp: 15,
        },
        {
          id: "arith-q2",
          kind: "mcq",
          prompt: "Pourquoi préférer SHL RAX, 2 à MOV RBX, 4 / MUL RBX pour multiplier par 4 ?",
          options: [
            "C'est plus court à écrire.",
            "C'est strictement plus rapide et n'utilise qu'un registre.",
            "MUL ne fonctionne pas avec 4.",
            "SHL met à zéro RAX.",
          ],
          answer: 1,
          explanation:
            "Décalage gauche de n bits = multiplication par 2^n. C'est une optimisation classique que tout compilateur fait.",
          xp: 10,
        },
      ],
    },
  ],
}

// ─────────────────────────────────────────────────────────────
//  MODULE 4 — CONTRÔLE DE FLUX
// ───────────────────────────────────────────────���─────────────
const m4: Module = {
  slug: "controle",
  title: "Sauts, boucles, fonctions",
  tagline: "Comment le CPU prend des décisions.",
  icon: "GitBranch",
  lessons: [
    {
      slug: "sauts",
      title: "JMP, JE, JNE, JL, JG",
      summary: "Le branchement conditionnel transforme une liste en programme.",
      estMin: 6,
      blocks: {
        simple:
          "JMP label : saut inconditionnel. JE/JNE/JL/JG : saut si certaine condition (lue dans les flags). On utilise des étiquettes (labels) pour nommer les destinations.",
        deep:
          "Un saut modifie RIP. Le coût d'un saut mal prédit par le CPU est élevé (10+ cycles). Les compilateurs optimisent l'ordre des branches selon la probabilité. Pour ton IR, exposer une notion de 'branche probable' (comme __builtin_expect) peut être utile.",
        example: {
          code: "    CMP RAX, 0\n    JE  est_nul\n    ; ici RAX != 0\n    MOV RBX, 1\n    JMP fin\nest_nul:\n    MOV RBX, 0\nfin:",
          explain:
            "C'est l'équivalent ASM de : if (rax == 0) rbx = 0; else rbx = 1; — deux chemins, un point de jonction.",
        },
        pitfall:
          "Oublier le JMP fin avant le label : sans lui, l'exécution 'tombe' dans le bloc suivant. C'est la 'fall-through' bug.",
        tip: "Préfixe tes labels locaux par un point (.L1, .end) — c'est la convention assembleur GNU pour qu'ils ne soient pas exportés comme symboles globaux.",
        next: "Avec les sauts, on construit des boucles.",
        mcuLink:
          "Dans ton IR, modélise les blocs de base (basic blocks) terminés par un terminator unique : br, br_cond, ret, switch. C'est exactement le modèle de LLVM.",
      },
      exercises: [
        {
          id: "saut-q1",
          kind: "translate",
          prompt: "Si RAX < 10, mettre RBX à 1, sinon 0. Écris la séquence (utilise label .pos pour le cas <10 et .fin pour la fin).",
          pseudo: "if (rax < 10) rbx = 1 else rbx = 0",
          solutions: [
            "cmp rax, 10\njl .pos\nmov rbx, 0\njmp .fin\n.pos:\nmov rbx, 1\n.fin:",
          ],
          hint: "CMP, puis JL vers le cas vrai, sinon écrire 0 et JMP fin.",
          explanation:
            "Le pattern : compare → saute si vrai → bloc faux → saute fin → bloc vrai → fin. C'est le squelette de tout 'if'.",
          xp: 20,
        },
      ],
    },
    {
      slug: "boucles",
      title: "Boucles : while, for, do-while",
      summary: "Une boucle = un saut arrière conditionnel.",
      estMin: 6,
      blocks: {
        simple:
          "Une boucle est juste un label en haut, du code, et un saut conditionnel qui revient au label tant que la condition est vraie.",
        deep:
          "Trois patrons : (1) test en tête (while) ; (2) test en queue (do-while) — souvent plus efficace ; (3) compteur descendant — élimine la comparaison. Les compilateurs convertissent souvent les for en compteur descendant si possible.",
        example: {
          code: "; for (int i = 0; i < 5; i++) sum += i;\nMOV RAX, 0      ; sum\nMOV RCX, 0      ; i\n.loop:\n  CMP RCX, 5\n  JGE .end\n  ADD RAX, RCX\n  INC RCX\n  JMP .loop\n.end:",
          explain:
            "Cette boucle est un 'while' classique. Notre compilateur McuScript pourrait la transformer en compteur descendant pour économiser le CMP.",
        },
        pitfall:
          "Oublier d'incrémenter le compteur → boucle infinie. Vérifie toujours qu'il y a une instruction qui modifie la condition de sortie.",
        tip: "Pour analyser une boucle inconnue, identifie : variable de boucle, condition, mise à jour, corps. Les 4 doivent être présents.",
        next: "On regroupe du code en fonctions.",
        mcuLink:
          "Pour McuScript, prévois une syntaxe simple : `loop N { ... }` ou `for i in 0..N`. Côté IR, traduit en blocs basiques avec br_cond.",
      },
      exercises: [
        {
          id: "loop-q1",
          kind: "trace",
          prompt: "Valeur de RAX à la fin ?",
          code: "MOV RAX, 0\nMOV RCX, 4\n.l:\nADD RAX, RCX\nDEC RCX\nJNZ .l",
          register: "RAX",
          expected: 10,
          explanation:
            "RCX prend 4,3,2,1 (sort quand 0). Somme = 4+3+2+1 = 10. Boucle compteur descendant : pas de CMP nécessaire car DEC pose ZF.",
          xp: 20,
        },
      ],
    },
    {
      slug: "fonctions",
      title: "Fonctions : CALL, RET, et la pile",
      summary: "Sauter vers une fonction, revenir au bon endroit.",
      estMin: 8,
      blocks: {
        simple:
          "CALL label : pousse l'adresse de retour sur la pile, puis saute. RET : dépile l'adresse et y saute. C'est tout.",
        deep:
          "CALL équivaut à PUSH RIP_suivant + JMP label. RET équivaut à POP RIP. Les conventions d'appel (System V, Windows x64) définissent QUI sauvegarde QUOI : registres préservés (callee-saved) vs scratch (caller-saved). C'est crucial pour ton ABI McuScript.",
        example: {
          code: "main:\n  MOV RDI, 5\n  CALL square\n  ; RAX = 25\n  RET\n\nsquare:\n  MOV RAX, RDI\n  IMUL RAX, RDI\n  RET",
          explain:
            "Convention System V : 1er argument dans RDI, valeur de retour dans RAX. C'est gravé dans la pierre — ton compilateur DOIT respecter cela pour interagir avec C.",
        },
        pitfall:
          "Modifier un registre callee-saved (RBX, RBP, R12-R15) sans le sauvegarder. La fonction appelante verra son état détruit.",
        tip: "Une fonction = un prologue (sauvegarder ce qu'on va casser, allouer locale) + corps + épilogue (restaurer + RET). Apprends ce squelette par cœur.",
        next: "On regarde la pile en détail.",
        mcuLink:
          "Définis ton ABI McuScript dès le début. Choisis : passage par registres jusqu'à 4-6 args, retour dans le registre 0, callee-saved fixés. Documente-le.",
      },
      exercises: [
        {
          id: "fn-q1",
          kind: "mcq",
          prompt: "Convention System V x86-64 : 1er argument entier passé dans...",
          options: ["RAX", "RBX", "RDI", "RSI"],
          answer: 2,
          explanation:
            "Ordre des args : RDI, RSI, RDX, RCX, R8, R9. Au-delà : pile.",
          xp: 10,
        },
        {
          id: "fn-q2",
          kind: "mcq",
          prompt: "RET fait quoi exactement ?",
          options: [
            "Met RAX à zéro.",
            "Saute au début du programme.",
            "POP l'adresse de retour depuis la pile et saute dessus.",
            "Ferme le programme.",
          ],
          answer: 2,
          explanation:
            "RET = POP RIP. C'est pour cela que CALL doit avoir poussé une adresse valide en pile.",
          xp: 10,
        },
      ],
    },
  ],
}

// ─────────────────────────────────────────────────────────────
//  MODULE 5 — MÉMOIRE & POINTEURS
// ─────────────────────────────────────────────────────────────
const m5: Module = {
  slug: "memoire",
  title: "Pile, pointeurs, adresses",
  tagline: "Là où vivent les variables.",
  icon: "Layers",
  lessons: [
    {
      slug: "pile",
      title: "La pile : PUSH, POP, RSP",
      summary: "Une zone mémoire LIFO pour les variables locales et les retours.",
      estMin: 7,
      blocks: {
        simple:
          "PUSH valeur : décrémente RSP de 8, écrit la valeur à [RSP]. POP dest : lit [RSP] dans dest, incrémente RSP de 8. La pile grandit vers les adresses BASSES.",
        deep:
          "RSP pointe toujours le sommet (la dernière valeur empilée). RBP est traditionnellement le 'frame pointer' : on le fixe au début de la fonction pour avoir un repère stable. Avec optimisations, RBP est souvent réutilisé comme registre général (-fomit-frame-pointer).",
        example: {
          code: "; sauvegarder RBX, faire un calcul, restaurer\nPUSH RBX        ; RSP -= 8, [RSP] = RBX\nMOV  RBX, 100\n; ... travail avec RBX ...\nPOP  RBX        ; RBX = [RSP], RSP += 8",
          explain:
            "C'est le mécanisme universel pour préserver des registres callee-saved. Push/pop doivent être appariés !",
        },
        pitfall:
          "Push sans pop (ou inversement) : la pile devient déséquilibrée et le RET sautera n'importe où — crash garanti.",
        tip: "Visualise la pile à l'envers, comme une tour qui pousse vers le bas. Garde un schéma sous les yeux.",
        next: "Les pointeurs : des nombres qui sont des adresses.",
        mcuLink:
          "Sur AVR, la pile est en SRAM, gérée par SPL/SPH. Très limitée (parfois 512 octets). Ton McuScript doit interdire la récursion profonde ou avertir l'utilisateur.",
      },
      exercises: [
        {
          id: "stack-q1",
          kind: "trace",
          prompt: "Valeur finale de RAX ?",
          code: "MOV RAX, 1\nPUSH RAX\nMOV RAX, 2\nPUSH RAX\nMOV RAX, 3\nPOP RAX\nPOP RAX",
          register: "RAX",
          expected: 1,
          explanation:
            "On empile 1, 2. RAX devient 3. POP → 2. POP → 1. La pile est LIFO : dernier entré, premier sorti.",
          xp: 20,
        },
      ],
    },
    {
      slug: "pointeurs",
      title: "Pointeurs et adressage",
      summary: "Une adresse = un nombre. Un pointeur = un registre qui tient une adresse.",
      estMin: 7,
      blocks: {
        simple:
          "[reg] = mémoire à l'adresse contenue dans reg. [reg + offset] = on ajoute un déplacement constant. [reg + reg2*scale + offset] = adressage indexé (parfait pour les tableaux).",
        deep:
          "L'adressage SIB (Scale-Index-Base) est l'arme secrète de x86 : MOV RAX, [RBX + RCX*8 + 16] charge tab[i] où chaque élément fait 8 octets, à partir d'un offset 16. Ton générateur de code doit savoir reconnaître ce patron pour produire du code dense.",
        example: {
          code: "; tab[i] où chaque élément = 4 octets\nLEA RAX, [tab]            ; RAX = adresse de tab\nMOV ECX, [RAX + RCX*4]    ; ECX = tab[RCX]",
          explain:
            "LEA charge l'adresse, pas la valeur. C'est aussi un calcul rapide pour 'reg = base + index*scale + offset'.",
        },
        pitfall:
          "Confondre LEA (charge l'adresse) et MOV (charge la valeur). LEA RAX, [RBX] est juste MOV RAX, RBX. LEA RAX, [RBX+RCX*2] est un calcul d'adresse.",
        tip: "LEA est souvent détourné comme une mini-ALU : LEA RAX, [RDI + RDI*4] calcule 5*RDI sans toucher aux flags.",
        next: "On synthétise tout ça dans la convention d'appel.",
        mcuLink:
          "Sur AVR, les pointeurs vivent dans X (R26:R27), Y (R28:R29), Z (R30:R31). Ton compilateur doit savoir qu'un pointeur 16 bits prend 2 registres.",
      },
      exercises: [
        {
          id: "ptr-q1",
          kind: "mcq",
          prompt: "Que fait LEA RAX, [RBX + RCX*4 + 8] ?",
          options: [
            "Charge la valeur mémoire à RBX+RCX*4+8 dans RAX.",
            "Calcule RAX = RBX + RCX*4 + 8 sans accès mémoire.",
            "Stocke RAX à l'adresse calculée.",
            "Lance une exception.",
          ],
          answer: 1,
          explanation:
            "LEA = Load Effective Address. Calcul pur, pas d'accès mémoire. Idéal pour combiner additions et multiplications par 2/4/8 en une instruction.",
          xp: 15,
        },
      ],
    },
  ],
}

// ─────────────────────────────────────────────────────────────
//  MODULE 6 — BIT-TRICKS & TYPES
// ─────────────────────────────────────────────────────────────
const m6: Module = {
  slug: "bits",
  title: "Bits & types",
  tagline: "L'art de penser binaire.",
  icon: "Binary",
  lessons: [
    {
      slug: "bitwise",
      title: "AND, OR, XOR, NOT, SHL, SHR",
      summary: "Le langage natif du transistor.",
      estMin: 6,
      blocks: {
        simple:
          "AND : 1 si les deux bits sont à 1. OR : 1 si au moins un. XOR : 1 si différents. NOT : inverse. SHL/SHR : décalage gauche/droite.",
        deep:
          "Idiomes essentiels : XOR RAX, RAX = remettre à zéro (encodage plus court que MOV RAX, 0). AND RAX, 1 = isoler le bit 0 (parité). OR avec un masque = activer des bits. Pour les microcontrôleurs, c'est 90% de la programmation des registres matériels.",
        example: {
          code: "; activer le bit 3 (LED) sans toucher aux autres\nMOV AL, [PORTB]\nOR  AL, 0b00001000   ; pose bit 3\nMOV [PORTB], AL\n\n; éteindre le bit 3\nAND AL, 0b11110111   ; masque inverse\n\n; basculer le bit 3\nXOR AL, 0b00001000",
          explain:
            "Set / Clear / Toggle : les 3 patrons que tu utiliseras des milliers de fois sur microcontrôleur.",
        },
        pitfall:
          "Décalage à droite signé (SAR) ≠ non signé (SHR). SAR conserve le bit de signe, SHR insère des zéros. Ton IR doit séparer les deux.",
        tip: "Apprends à penser en hexadécimal et binaire fluidement : 0xFF = 8 bits à 1 = 0b11111111. 0xF0 = 4 bits hauts.",
        next: "Bits + types = base des structures de données.",
        mcuLink:
          "McuScript devra fournir des opérateurs bit-précis (set_bit, clear_bit, toggle_bit) qui se compilent en une seule instruction. C'est ce que le C ne fait pas bien et que tu peux améliorer.",
      },
      exercises: [
        {
          id: "bit-q1",
          kind: "mcq",
          prompt: "Comment mettre à zéro RAX de la façon la plus compacte ?",
          options: ["MOV RAX, 0", "XOR RAX, RAX", "SUB RAX, RAX", "Toutes fonctionnent, XOR est la plus courte"],
          answer: 3,
          explanation:
            "XOR RAX, RAX fait 3 octets, MOV RAX, 0 en fait 7. Tous les compilateurs préfèrent XOR.",
          xp: 10,
        },
        {
          id: "bit-q2",
          kind: "mcq",
          prompt: "Pour activer le bit 5 d'un registre AL sans toucher aux autres :",
          options: [
            "AND AL, 0b00100000",
            "OR  AL, 0b00100000",
            "XOR AL, 0b00100000",
            "MOV AL, 0b00100000",
          ],
          answer: 1,
          explanation:
            "OR avec un masque qui a le bit voulu à 1 active ce bit. AND aurait éteint TOUS les autres.",
          xp: 15,
        },
      ],
    },
    {
      slug: "types-tailles",
      title: "Types et tailles : byte, word, dword, qword",
      summary: "8, 16, 32, 64 bits — tout n'est qu'octets.",
      estMin: 5,
      blocks: {
        simple:
          "byte = 8 bits, word = 16, dword = 32, qword = 64. En ASM Intel, tu spécifies parfois la taille : MOV byte ptr [RAX], 5.",
        deep:
          "Le typage en ASM est implicite par taille de registre. EAX = 32 bits, donc l'opération est 32 bits. Ton IR doit explicitement typer chaque opération (i8, i16, i32, i64) — c'est le modèle LLVM. Pas d'ambiguïté.",
        example: {
          code: "MOV byte  ptr [RAX], 0xFF      ; 1 octet\nMOV word  ptr [RAX], 0x1234    ; 2 octets\nMOV dword ptr [RAX], 0xCAFE    ; 4 octets\nMOV qword ptr [RAX], 0x1122334455",
          explain:
            "La taille détermine combien d'octets seront effectivement écrits. Erreur de taille = corruption de données.",
        },
        pitfall:
          "Étendre un i8 négatif vers i32 sans extension de signe (MOVSX) → tu obtiens une valeur fausse. MOVZX = zéro extension (non signé), MOVSX = sign extension.",
        tip: "Quand tu conçois ton langage, fais des entiers de tailles fixes (i8, i16, i32, i64, u…) plutôt que des 'int' flous. Rust et Zig ont raison sur ce point.",
        next: "On conclut sur la convention d'appel.",
        mcuLink:
          "Sur AVR (8 bits), un i32 occupe 4 registres. Ton ABI doit décider lesquels. Sur ARM (32 bits), un i32 = 1 registre. Documente ça.",
      },
      exercises: [
        {
          id: "type-q1",
          kind: "match",
          prompt: "Associe taille et nombre d'octets.",
          pairs: [
            { left: "byte", right: "1 octet (8 bits)" },
            { left: "word", right: "2 octets (16 bits)" },
            { left: "dword", right: "4 octets (32 bits)" },
            { left: "qword", right: "8 octets (64 bits)" },
          ],
          explanation:
            "Les noms 'word/dword/qword' viennent du 8086 (16 bits). 'word' y était la taille naturelle.",
          xp: 15,
        },
      ],
    },
  ],
}

// ─────────────────────────────────────────────────────────────
//  MODULE 7 — MICROCONTRÔLEURS
// ─────────────────────────────────────────────────────────────
const m7: Module = {
  slug: "mcu",
  title: "Microcontrôleurs",
  tagline: "Là où l'ASM est encore roi.",
  icon: "CircuitBoard",
  lessons: [
    {
      slug: "mmio",
      title: "Registres matériels (MMIO)",
      summary: "Le matériel se programme par lecture/écriture mémoire.",
      estMin: 6,
      blocks: {
        simple:
          "Sur microcontrôleur, les périphériques (GPIO, UART, timers) sont mappés à des adresses mémoire spéciales. Y écrire = configurer le matériel. Y lire = lire l'état.",
        deep:
          "Exemple sur ATmega328 : PORTB = 0x25, DDRB = 0x24, PINB = 0x23. Mettre DDRB.bit5 à 1 configure la pin 13 en sortie. Mettre PORTB.bit5 à 1 allume la LED. C'est de l'arithmétique sur mémoire mappée. Aucune magie.",
        example: {
          code: "; ATmega328 — allumer la LED sur pin 13 (PB5)\nLDI  R16, (1<<5)         ; charge 0b00100000\nOUT  0x04, R16           ; DDRB = sortie sur PB5\nOUT  0x05, R16           ; PORTB = HIGH",
          explain:
            "OUT est l'instruction AVR pour écrire dans l'espace I/O. Sur ARM, on ferait STR vers une adresse type 0x40020000.",
        },
        pitfall:
          "Oublier que ces registres sont volatile : le compilateur ne doit JAMAIS les optimiser (mise en cache dans un registre). En C, on utilise volatile. Dans McuScript, prévois un type ou un attribut explicite.",
        tip: "Crée un module 'register map' généré depuis les fichiers SVD officiels (ARM) ou les datasheets. Ne hardcode jamais les adresses.",
        next: "Les interruptions : le matériel qui parle au CPU.",
        mcuLink:
          "Le killer feature de McuScript : un sucre syntaxique du genre `pinB[5] := high` qui se compile en une seule instruction. Le compilateur sait que c'est volatile, atomique, et peut vérifier les accès.",
      },
      exercises: [
        {
          id: "mmio-q1",
          kind: "mcq",
          prompt: "Pourquoi un registre matériel doit-il être marqué 'volatile' ?",
          options: [
            "Pour qu'il prenne moins de place.",
            "Pour empêcher le compilateur de cacher sa valeur dans un registre CPU et faire des lectures fantômes.",
            "Parce qu'il change de nom à chaque compilation.",
            "Pour qu'il soit thread-safe automatiquement.",
          ],
          answer: 1,
          explanation:
            "Sans volatile, le compilateur peut supposer que la valeur ne change pas et omettre les relectures, ce qui casse toute logique matérielle (un timer, une UART, un GPIO).",
          xp: 15,
        },
      ],
    },
    {
      slug: "interrupts",
      title: "Interruptions",
      summary: "Le matériel interrompt le CPU pour exiger son attention.",
      estMin: 7,
      blocks: {
        simple:
          "Quand un événement matériel survient (timer expiré, octet UART reçu, bouton pressé), le CPU sauvegarde son état, saute vers une routine (ISR), exécute, puis revient.",
        deep:
          "L'ISR (Interrupt Service Routine) doit être courte, ne pas appeler de fonctions complexes, sauvegarder/restaurer les registres qu'elle utilise, et finir par RETI (return from interrupt). Les flags sont re-restaurés. Pour ton compilateur : générer une ISR demande une convention d'appel spéciale (toujours sauvegarder TOUT).",
        example: {
          code: "; pseudo AVR : ISR du Timer1\n.org 0x001A\n  JMP timer1_isr\n\ntimer1_isr:\n  PUSH R16\n  IN   R16, SREG\n  PUSH R16\n  ; ... travail court ...\n  POP  R16\n  OUT  SREG, R16\n  POP  R16\n  RETI",
          explain:
            "On sauvegarde R16, puis SREG (les flags), on travaille, on restaure dans l'ordre inverse. RETI ré-active les interruptions globales en plus du retour.",
        },
        pitfall:
          "Faire trop de travail dans une ISR. Règle : 'set un flag, sors'. Le main loop traite les conséquences.",
        tip: "Modélise dans McuScript des fonctions taggées `interrupt fn timer_tick() { ... }` que le compilateur traite spécialement.",
        next: "On boucle vers la conception du langage.",
        mcuLink:
          "C'est exactement comme cela que Rust embedded fait avec #[interrupt]. Ton McuScript peut faire pareil, en plus simple syntaxiquement.",
      },
      exercises: [
        {
          id: "isr-q1",
          kind: "mcq",
          prompt: "Quelle est la règle d'or pour une ISR ?",
          options: [
            "Faire un maximum de calculs pour ne pas perturber le main.",
            "Être très courte : marquer un flag et laisser le main loop traiter.",
            "Toujours appeler malloc.",
            "Désactiver toutes les autres ISR pendant 10 ms.",
          ],
          answer: 1,
          explanation:
            "Une ISR longue bloque les autres interruptions et casse le temps réel. Pattern classique : ISR pose un flag, main loop le voit et réagit.",
          xp: 15,
        },
      ],
    },
  ],
}

// ─────────────────────────────────────────────────────────────
//  MODULE 8 — VERS McuScript
// ─────────────────────────────────────────────────────────────
const m8: Module = {
  slug: "mcuscript",
  title: "Vers McuScript",
  tagline: "De l'ASM au langage : IR, LLVM, backend C++.",
  icon: "Wand",
  lessons: [
    {
      slug: "ir",
      title: "Concevoir un IR (Intermediate Representation)",
      summary: "Le pont entre ton langage et la machine.",
      estMin: 10,
      blocks: {
        simple:
          "Un IR est une représentation interne du programme, plus simple que le langage source mais plus structurée que l'ASM. Il sert à appliquer les optimisations et à générer du code pour plusieurs cibles.",
        deep:
          "Principes : (1) SSA (Static Single Assignment) — chaque variable n'est assignée qu'une fois ; (2) blocs basiques terminés par un terminator ; (3) typage explicite ; (4) opérations atomiques. C'est exactement ce que fait LLVM IR. Pour McuScript, écris d'abord ton propre IR minimal pour comprendre, puis lower vers LLVM IR pour bénéficier de toutes les optimisations gratuites.",
        example: {
          code: "// langage McuScript\nfn add(a: i32, b: i32) -> i32 { a + b }\n\n; ↓ ton IR (forme proche LLVM)\ndefine i32 @add(i32 %a, i32 %b) {\nentry:\n  %r = add i32 %a, %b\n  ret i32 %r\n}\n\n; ↓ ASM x86-64 (généré par LLVM)\nadd:\n  lea eax, [rdi + rsi]\n  ret",
          explain:
            "Trois niveaux, trois rôles : le langage = ergonomie ; l'IR = optimisation ; l'ASM = exécution. Sépare-les soigneusement.",
        },
        pitfall:
          "Vouloir un IR trop riche dès le début (génériques, traits, async). Commence avec : entiers, fonctions, branches, mémoire. Tout le reste se réécrit (desugar) vers ces primitives.",
        tip: "Garde ton IR minimal : 15-20 opcodes suffisent pour démarrer (add, sub, mul, load, store, br, br_cond, call, ret, cmp, and, or, xor, shl, shr).",
        next: "On regarde concrètement comment ton compilateur sera structuré en C++.",
        mcuLink:
          "Si tu veux cibler ARM Cortex-M, AVR, RISC-V : LLVM est ton ami. Tu écris ton IR → tu le converti en LLVM IR → LLVM produit l'ASM cible.",
      },
      exercises: [
        {
          id: "ir-q1",
          kind: "mcq",
          prompt: "Que signifie SSA ?",
          options: [
            "Static System Architecture",
            "Static Single Assignment — chaque variable est assignée une seule fois.",
            "Stack Storage Allocation",
            "Standard Symbol Allocation",
          ],
          answer: 1,
          explanation:
            "Avec SSA, chaque définition est unique. C'est ce qui rend les optimisations (constant propagation, dead code elimination) triviales à écrire.",
          xp: 15,
        },
        {
          id: "ir-q2",
          kind: "mcq",
          prompt: "Pour McuScript débutant, combien d'opcodes IR viser au début ?",
          options: ["Aucun, tout en LLVM IR directement.", "Environ 15-20.", "Plus de 100, pour la richesse.", "Cela dépend du jour."],
          answer: 1,
          explanation:
            "Un petit IR est testable, débogable, lisible. Tu pourras toujours en ajouter. L'inverse est faux : un IR trop riche est presque irrécupérable.",
          xp: 10,
        },
      ],
    },
    {
      slug: "compiler-arch",
      title: "Architecture d'un compilateur en C++",
      summary: "Frontend → IR → Backend. Trois mondes, trois fichiers.",
      estMin: 8,
      blocks: {
        simple:
          "Un compilateur a 3 grandes parties : frontend (lexer + parser + AST + checks) ; middle-end (IR + passes d'optimisation) ; backend (sélection d'instructions + register allocation + émission).",
        deep:
          "En C++, organise par dossiers : src/lex, src/parse, src/ast, src/sema, src/ir, src/passes, src/codegen. Une règle d'or : aucune dépendance circulaire. Le backend ne connaît pas le frontend. Si tu utilises LLVM, ton backend devient une simple traduction IR→LLVM IR.",
        example: {
          code: "// pipeline\nsource.mcu\n   │  Lexer  → tokens\n   │  Parser → AST\n   │  Sema   → AST typé\n   │  Lowering → ton IR (SSA)\n   │  Passes (constfold, DCE, inline)\n   │  → LLVM IR\n   │  → llc / ton backend\n   ↓\nfirmware.elf",
          explain:
            "Chaque flèche est un module C++ avec une fonction principale claire et une représentation d'entrée/sortie typée.",
        },
        pitfall:
          "Mélanger AST et IR. L'AST est près de la syntaxe (sucre, types nominaux). L'IR est près de la machine (opcodes, types de bas niveau). Garde-les distincts.",
        tip: "Écris d'abord un compilateur 'hello world' qui ne fait que `print(42)`. Tout le pipeline doit fonctionner avant d'ajouter une seule feature.",
        next: "On dessine la roadmap McuScript complète.",
        mcuLink:
          "Stratégie : Phase 1 = frontend + ton IR + interpréteur (pour tester). Phase 2 = lowering vers LLVM IR. Phase 3 = optimisations spécifiques à l'embedded.",
      },
      exercises: [
        {
          id: "arch-q1",
          kind: "match",
          prompt: "Associe phase et responsabilité.",
          pairs: [
            { left: "Lexer", right: "Texte → suite de tokens" },
            { left: "Parser", right: "Tokens → AST" },
            { left: "Sema", right: "AST → AST typé (vérifs)" },
            { left: "Codegen", right: "IR → ASM cible" },
          ],
          explanation:
            "C'est le pipeline universel. Que ce soit GCC, Rustc, ou ton McuScript, on retrouve ces 4 phases.",
          xp: 20,
        },
      ],
    },
    {
      slug: "design-langage",
      title: "Conception : règles d'or pour ton langage",
      summary: "Les pièges classiques et comment les éviter.",
      estMin: 8,
      blocks: {
        simple:
          "Concevoir un langage est un exercice de DISCIPLINE. Le défaut le plus courant : ajouter des features avant que les fondations soient solides.",
        deep:
          "10 règles : (1) IR minimal au début ; (2) frontend/IR/backend séparés ; (3) types simples et explicites ; (4) syntaxe cohérente (un seul style) ; (5) garder peu de mots-clés ; (6) tests à chaque pas ; (7) penser génération de code dès la conception du langage ; (8) viser plusieurs architectures via LLVM ; (9) documenter les choix ; (10) implémenter les bases avant les optimisations.",
        example: {
          code: "// McuScript — proposition initiale\nfn blink(pin: PinId, ms: u32) {\n    loop {\n        pin := high\n        sleep_ms(ms)\n        pin := low\n        sleep_ms(ms)\n    }\n}\n\n// Lisible, typé, bas niveau, sans surprise.\n// Le compilateur peut le mapper directement à de l'ASM AVR.",
          explain:
            "Chaque construction du langage doit avoir un coût ASM clair en tête. Si tu ne peux pas l'imaginer, c'est probablement un mauvais design.",
        },
        pitfall:
          "Ajouter des features 'parce que c'est cool' (closures, async, GC). Sur micro, chaque feature a un coût en mémoire et en cycles. Reste sobre.",
        tip: "Garde un fichier DESIGN.md qui liste TOUS les choix (syntaxe, ABI, types). À chaque PR, mets-le à jour. C'est ton langage, pas celui des autres.",
        next: "Tu as toutes les pièces : la suite, c'est de pratiquer dans le laboratoire et de commencer ton compilateur.",
        mcuLink:
          "Cette leçon EST le cœur du projet. Relis-la régulièrement quand tu seras tenté d'ajouter trop. La sobriété est ton meilleur outil.",
      },
      exercises: [
        {
          id: "design-q1",
          kind: "mcq",
          prompt: "Premier conseil pour démarrer ton langage ?",
          options: [
            "Définir 50 mots-clés pour bien commencer.",
            "Implémenter d'abord un sous-ensemble minimal qui compile end-to-end.",
            "Écrire toutes les optimisations LLVM avant d'avoir un parser.",
            "Cibler 10 architectures dès le sprint 1.",
          ],
          answer: 1,
          explanation:
            "Faire un pipeline minimal qui marche (parser → IR → ASM → exécution) AVANT d'ajouter des features. C'est la règle de Niklaus Wirth.",
          xp: 20,
        },
        {
          id: "design-q2",
          kind: "mcq",
          prompt: "Pourquoi viser LLVM comme backend ?",
          options: [
            "Pour la mode.",
            "Pour bénéficier d'optimisations matures et cibler beaucoup d'architectures avec un seul backend (le tien étant : émettre du LLVM IR).",
            "Parce que LLVM est obligatoire en embarqué.",
            "Parce que c'est plus rapide à compiler que GCC.",
          ],
          answer: 1,
          explanation:
            "LLVM offre x86, ARM, RISC-V, AVR, MIPS... Tu écris ton IR → tu le convertis en LLVM IR → tu profites de tout ce travail gratuitement.",
          xp: 15,
        },
      ],
    },
  ],
}

// ─────────────────────────────────────────────────────────────
//  MODULE 9 — PRAXIS : DEBUG, OPTIM, LECTURE
// ─────────────────────────────────────────────────────────────
const m9: Module = {
  slug: "praxis",
  title: "Praxis : debug, optim, lecture",
  tagline: "Les compétences de l'ingénieur ASM au quotidien.",
  icon: "Terminal",
  lessons: [
    {
      slug: "debugging",
      title: "Déboguer du code assembleur",
      summary: "Méthode : observer, isoler, hypothéser, vérifier.",
      estMin: 8,
      blocks: {
        simple:
          "Déboguer de l'ASM = avoir les yeux partout : registres, drapeaux, pile, mémoire, et la prochaine instruction. Le débogueur (gdb, lldb) te montre tout cela. Le laboratoire McuLab fait pareil, en pédagogique.",
        deep:
          "La méthode universelle : (1) reproduire le bug avec le minimum de code ; (2) tracer pas-à-pas en surveillant les registres concernés ; (3) avant chaque instruction, prédire l'effet ; (4) si la prédiction diffère de la réalité, tu as trouvé l'erreur. C'est exactement ce qu'on fait avec GDB : `stepi`, `info registers`, `x/16xb $rsp`. Quand tu construis ton compilateur, fournis dès le départ un mode `--print-ir` et `--print-asm` pour pouvoir auditer la sortie.",
        example: {
          code: "; bug : pourquoi RAX vaut 0 à la fin ?\nMOV RAX, 5\nMOV RBX, 3\nSUB RBX, RAX    ; ← erreur : on soustrait à RBX, pas à RAX\nMOV RAX, RBX     ; RAX = 3 - 5 = -2\nHLT\n; Le bug : l'ordre des opérandes en syntaxe Intel est dst, src.\n; SUB RBX, RAX fait RBX -= RAX, pas l'inverse.",
          explain:
            "Stepping pas-à-pas dans le labo, on voit RBX passer à -2 et l'ampoule s'allume. Ce genre d'erreur d'opérandes représente 30% des bugs ASM des débutants.",
        },
        pitfall:
          "Déboguer 'à l'intuition' sans regarder l'état réel. L'ASM ne pardonne aucune supposition floue : ouvre la fenêtre des registres et lis la vérité.",
        tip: "Garde un papier divisé en 4 colonnes (registres, drapeaux, pile, mémoire). Mets-le à jour à chaque step. Au bout de 5 minutes, tu vois le bug.",
        next: "Maintenant qu'on sait observer, apprenons à optimiser.",
        mcuLink:
          "Pour McuScript, prévois dès le début : `mcuc --emit-ir`, `mcuc --emit-asm`, et un mode trace qui dump l'état après chaque pass IR. Sans cela, tu seras aveugle dans 6 mois.",
      },
      exercises: [
        {
          id: "debug-q1",
          kind: "trace",
          prompt: "Trouve le vrai résultat. Valeur finale de RAX ?",
          code: "MOV RAX, 10\nMOV RBX, 3\nSUB RBX, RAX\nMOV RAX, RBX",
          register: "RAX",
          expected: -7,
          explanation:
            "SUB RBX, RAX → RBX = 3 - 10 = -7. Puis RAX = RBX = -7. Le piège classique : on lit dans le mauvais sens.",
          xp: 20,
        },
        {
          id: "debug-q2",
          kind: "mcq",
          prompt: "Tu as un bug : ton programme boucle à l'infini. Premier réflexe ?",
          options: [
            "Réécrire le programme.",
            "Vérifier l'instruction qui décide de la sortie de boucle (le saut conditionnel) et son drapeau associé.",
            "Désactiver les optimisations du compilateur.",
            "Redémarrer la machine.",
          ],
          answer: 1,
          explanation:
            "Une boucle infinie = soit la condition n'est jamais fausse, soit le saut conditionnel ne lit pas le bon flag. Inspecte CMP/TEST + Jcc en pas-à-pas.",
          xp: 15,
        },
      ],
    },
    {
      slug: "optimisation",
      title: "Optimisations classiques",
      summary: "Les patterns que tout compilateur applique — et que tu vas générer.",
      estMin: 9,
      blocks: {
        simple:
          "Une optimisation = obtenir le même résultat avec moins d'instructions, moins de cycles, ou moins de mémoire. Sept idiomes couvrent 80% des cas : XOR-clear, SHL/SHR, LEA-mini-ALU, compteur descendant, fold de constantes, peephole, élimination de code mort.",
        deep:
          "Un compilateur applique ces patterns automatiquement (passes 'peephole' et 'instcombine' dans LLVM). Quand tu écris ton compilateur, tu peux soit en implémenter quelques-uns à la main, soit déléguer à LLVM. Connaître ces patterns te permet aussi de juger la qualité du code généré : si tu vois encore 'MOV RAX, 0' et 'MUL RBX, 4' dans la sortie, ton compilateur n'optimise pas.",
        example: {
          code: "; — version naïve\nMOV RAX, 0       ; 7 octets\nMOV RBX, 4\nMUL RBX          ; ~5 cycles\n\n; — version optimisée\nXOR RAX, RAX     ; 3 octets, plus rapide\nSHL RBX, 2       ; ×4 en 1 cycle\n\n; LEA détourné en ALU\nLEA RAX, [RDI + RDI*4]   ; RAX = 5*RDI, gratuit",
          explain:
            "Mêmes résultats. Code plus dense, plus rapide. C'est le quotidien du backend de compilateur.",
        },
        pitfall:
          "Optimiser trop tôt dans ton compilateur. Règle de Knuth : 'premature optimization is the root of all evil'. Fais d'abord que ça compile correctement, mesure ensuite, optimise enfin.",
        tip: "Ouvre Compiler Explorer (godbolt.org), colle 'int square(int x){return x*x;}', et regarde l'ASM. C'est ta meilleure école d'optimisation.",
        next: "Optimiser implique de lire l'ASM généré : la dernière compétence-clé.",
        mcuLink:
          "Pour McuScript, prévois ces passes IR dans cet ordre : (1) constant folding, (2) DCE, (3) peephole (XOR-clear, SHL pour MUL puissance 2). Implémente-les SUR TON IR avant LLVM, ainsi tu pourras les conserver même si tu changes de backend.",
      },
      exercises: [
        {
          id: "optim-q1",
          kind: "match",
          prompt: "Associe pattern naïf et version optimisée.",
          pairs: [
            { left: "MOV RAX, 0", right: "XOR RAX, RAX" },
            { left: "MUL par 8", right: "SHL reg, 3" },
            { left: "DIV par 4 (unsigned)", right: "SHR reg, 2" },
            { left: "Test si zéro", right: "TEST reg, reg + JZ" },
            { left: "5*RDI sans MUL", right: "LEA RAX, [RDI+RDI*4]" },
          ],
          explanation:
            "Ces 5 patterns sont reconnus par tous les backends sérieux. Ton compilateur McuScript devra les générer ou laisser LLVM le faire.",
          xp: 25,
        },
        {
          id: "optim-q2",
          kind: "mcq",
          prompt: "Pourquoi un compteur de boucle DESCENDANT est-il souvent plus rapide ?",
          options: [
            "Parce que les processeurs comptent mieux à l'envers.",
            "Parce que DEC pose ZF, donc on n'a plus besoin de CMP — une instruction en moins par tour.",
            "Parce que cela permet d'utiliser RAX plutôt que RCX.",
            "Cela ne change rien.",
          ],
          answer: 1,
          explanation:
            "DEC met à jour ZF. Un JNZ derrière, et la sortie est gratuite. C'est l'idiome ASM le plus universel pour les boucles.",
          xp: 15,
        },
        {
          id: "optim-q3",
          kind: "translate",
          prompt: "Optimise : multiplier RAX par 16 sans MUL. (Donne UNE seule instruction.)",
          pseudo: "rax = rax * 16",
          solutions: ["shl rax, 4"],
          hint: "16 = 2^4. Décalage gauche.",
          explanation:
            "SHL RAX, 4 = multiplier par 2^4 = 16. Une instruction, gratuite, pas de flag à gérer.",
          xp: 20,
        },
      ],
    },
    {
      slug: "lecture-code",
      title: "Lire le code machine généré",
      summary: "Comprendre la sortie de GCC/Clang : la compétence qui change tout.",
      estMin: 8,
      blocks: {
        simple:
          "Quand tu écris du C ou du Rust, le compilateur produit de l'ASM. Savoir lire cette sortie te dit : combien ça coûte, comment c'est implémenté, où sont les fuites de performance. Outils : `gcc -S -O2 fichier.c`, `objdump -d binaire`, et surtout godbolt.org.",
        deep:
          "Méthode : (1) compile avec `-O0` pour voir la traduction littérale ; (2) compile avec `-O2` pour voir l'optimisation appliquée ; (3) compare. Tu vois apparaître : disparition de variables, fusion d'opérations, vectorisation, déroulement de boucles. Pour ton compilateur, c'est l'oracle : si la sortie de Clang -O2 sur un programme équivalent est plus dense que la tienne, tu sais où chercher.",
        example: {
          code: "// C source\nint sum(int n) {\n  int s = 0;\n  for (int i = 0; i <= n; i++) s += i;\n  return s;\n}\n\n; ASM Clang -O2 (x86-64) — surprenant !\nsum:\n  test edi, edi\n  js   .ret_zero\n  lea  eax, [rdi + 1]\n  imul eax, edi\n  shr  eax, 1\n  add  eax, edi\n  ret\n.ret_zero:\n  xor eax, eax\n  ret",
          explain:
            "Clang a reconnu la formule de Gauss : Σi=0..n = n*(n+1)/2. Plus de boucle ! C'est ce qu'on appelle 'idiom recognition'. Aucun humain ne l'aurait écrit à la main.",
        },
        pitfall:
          "Lire l'ASM en `-O0` et croire que c'est ce qui s'exécute en production. Toujours lire la version optimisée.",
        tip: "Garde godbolt.org en favori. À chaque fois que tu doutes du coût d'une construction de ton langage, teste l'équivalent C et regarde l'ASM produit.",
        next: "Tu as toutes les compétences : passons aux mini-projets et au projet final.",
        mcuLink:
          "Pour McuScript, intègre godbolt-style : ton compilateur doit pouvoir afficher AST, IR, LLVM IR et ASM côte-à-côte pour un même programme. C'est ton meilleur outil de debug et de pédagogie.",
      },
      exercises: [
        {
          id: "read-q1",
          kind: "mcq",
          prompt: "Tu vois `xor eax, eax` au début d'une fonction. Que fait-il ?",
          options: [
            "Initialise un XOR matériel.",
            "Met EAX à 0 (encodage plus court que MOV EAX, 0). Souvent c'est 'return 0'.",
            "Échange EAX avec lui-même.",
            "Désactive les interruptions.",
          ],
          answer: 1,
          explanation:
            "x XOR x = 0. C'est l'idiome universel pour mettre un registre à zéro, et donc souvent le 'return 0' compilé.",
          xp: 15,
        },
        {
          id: "read-q2",
          kind: "mcq",
          prompt: "Méthode pour évaluer le coût d'une feature de ton langage ?",
          options: [
            "Lire l'ASM produit par un équivalent C compilé en -O2.",
            "Demander à ChatGPT.",
            "Bench naïvement avec `time`.",
            "Espérer que tout aille bien.",
          ],
          answer: 0,
          explanation:
            "L'ASM ne ment pas. Le coût d'un appel de fonction, d'une indirection, d'un cast, se voit en quelques instructions sur godbolt.",
          xp: 15,
        },
      ],
    },
  ],
}

export const MODULES: Module[] = [m1, m2, m3, m4, m5, m6, m7, m8, m9]

export function getAllLessons() {
  return MODULES.flatMap((m) => m.lessons.map((l) => ({ module: m, lesson: l })))
}

export function findLesson(slug: string) {
  for (const m of MODULES) {
    const l = m.lessons.find((x) => x.slug === slug)
    if (l) return { module: m, lesson: l }
  }
  return null
}

export function lessonNeighbors(slug: string) {
  const all = getAllLessons()
  const idx = all.findIndex((x) => x.lesson.slug === slug)
  return {
    prev: idx > 0 ? all[idx - 1] : null,
    next: idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null,
    index: idx,
    total: all.length,
  }
}

export function totalXp() {
  return getAllLessons().reduce(
    (acc, x) => acc + x.lesson.exercises.reduce((s, e) => s + e.xp, 0),
    0,
  )
}
