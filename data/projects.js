window.PROJECTS = {
  profile: {
    email: "coma.cmmirar@gmail.com",
    resume: "public/docs/CynthiaMaeMirar_ResumeCV.pdf",
    open: "Open to internships, collaborations, freelance projects, and employment.",
    about: [
      'Cynthia Mae I. Mirar, also known as <mark>coma</mark> digitally, is a Philippine based multidisciplinary artist whose work revolves around 3D modeling, visual design, and digital experimentation. They are interested in exploring how art and technology intersect, with an ongoing curiosity for creative coding, interactive media, and generative visuals.',
      'coma is currently completing her undergraduate degree of BS Entertainment and Multimedia Computing at <u>West Visayas State University</u>.'
    ],
    socials: {
      Instagram: "https://instagram.com/",
      ArtStation: "https://artstation.com/",
      GitHub: "https://github.com/",
      LinkedIn: "https://linkedin.com/"
    },
    landingModel: "public/models/mantis.glb"
  },
  toolkit: {
    row1: [
      "HTML",
      "CSS",
      "JavaScript",
      "Python",
      "bpy",
      "Unity",
      "Git / Github"
    ],
    row2: [
      "Blender",
      "Clip Studio Paint",
      "Illustrator",
      "Photoshop",
      "After Effects",
      "Figma",
      "Davinci Resolve",
      "Canva"
    ]
  },
  categories: [
    {
      id: "3d-art",
      label: "3D Art",
      items: [
        {
          title: "I Thought I was an Alien",
          software: "Blender",
          type: "model",
          model: "public/models/mantis.glb",
          poster: "public/projects/3d-art/ptoloemeia/ptoloemeia-thumb.webp",
          description:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
          renders: [
            "public/projects/3d-art/alien/mantis_render_1.webp",
            "public/projects/3d-art/alien/mantis_render_2.webp",
            "public/projects/3d-art/alien/mantis_render_3.webp",
            "public/projects/3d-art/alien/mantis_render_4.webp",
            "public/projects/3d-art/alien/mantis_render_5.webp",
            "public/projects/3d-art/alien/mantis_render_6.webp",
            "public/projects/3d-art/alien/mantis_render_7.webp",
            "public/projects/3d-art/alien/mantis_render_8.webp",
            "public/projects/3d-art/alien/mantis_render_9.webp",
            "public/projects/3d-art/alien/mantis_render_10.webp"
          ]
        },
        {
          title: "Ptolomaea",
          software: "Blender",
          type: "model",
          model: "public/models/ptolomaea.glb",
          poster: "public/projects/3d-art/ptoloemeia/ptoloemeia-thumb.webp",
          description:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
          renders: [
            "public/projects/3d-art/ptolomaea/ptolemaea_render_1.webp",
            "public/projects/3d-art/ptolomaea/ptolemaea_render_2.webp",
            "public/projects/3d-art/ptolomaea/ptolemaea_render_3.webp",
            "public/projects/3d-art/ptolomaea/ptolemaea_render_4.webp",
            "public/projects/3d-art/ptolomaea/ptolemaea_render_5.webp",
            "public/projects/3d-art/ptolomaea/ptolemaea_render_6.webp"
          ]
        },
        {
          title: "Ravcynolkir",
          software: "Blender",
          type: "model",
          model: "public/models/ravcynolkir.glb",
          poster: "public/projects/3d-art/ptoloemeia/ptoloemeia-thumb.webp",
          description:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
          renders: [
            "public/projects/3d-art/ravcynolkir/racynolkir_render_1.webp",
            "public/projects/3d-art/ravcynolkir/racynolkir_render_2.webp"
          ]
        }
      ]
    },
    {
      id: "games",
      label: "Game Development",
      items: [
        {
          title: "KonTEXTo",
          software: "Unity",
          type: "game",
          model: "public/models/computer.glb",
          video: "public/projects/games/kontexto/kontexto-bg-loop.mp4",
          webm: "public/projects/games/kontexto/kontexto-bg-loop.webm",
          poster: "public/projects/games/kontexto/kontexto-bg-poster.webp",
          icons: {
            about: "public/projects/games/kontexto/about_icon.svg",
            features: "public/projects/games/kontexto/features_icon.svg",
            gallery: "public/projects/games/kontexto/gallery_icon.svg",
            collaborators: "public/projects/games/kontexto/collaborators_icon.svg",
            contribution: "public/projects/games/kontexto/coma_icon.svg",
            exit: "public/projects/games/kontexto/exit_icon.svg",
            itchio: "public/projects/games/kontexto/itchio_icon.svg",
            github: "public/projects/games/kontexto/github_icon.svg"
          },
          gallery: [
            "public/projects/games/kontexto/kontexto-gallery-01.webp",
            "public/projects/games/kontexto/kontexto-gallery-02.webp",
            "public/projects/games/kontexto/kontexto-gallery-03.webp",
            "public/projects/games/kontexto/kontexto-gallery-04.webp",
            "public/projects/games/kontexto/kontexto-gallery-05.webp",
            "public/projects/games/kontexto/kontexto-gallery-06.webp"
          ],
          sections: [
            {
              label: "About KonTEXTo",
              html:
                "<p>A capstone undergraduate thesis for Entertainment and Multimedia Computing, built in collaboration with groupmates. KonTEXTo is a campus life simulator that turns document formatting into gameplay. Explore a 3D campus as Kiko, build relationships, and complete text-editing assignments for your adviser.</p><p>Built in Unity 6 with UI Toolkit as a senior thesis project by an Entertainment and Multimedia Computing student team at West Visayas State University. KonTEXTo connects academic research with independent game development through practical text-editing and document-layout challenges.</p>"
            },
            {
              label: "Game Features",
              html:
                "<ul><li>Edit and assemble documents in a custom text editor, then receive grades and detailed feedback on your formatting.</li><li>Explore campus at your own pace to discover tasks and story details.</li><li>Meet characters whose dialogue responds to completed tasks and grades.</li><li>Pick up where you left off with auto-saved progress, location, and relationships.</li><li>Narrative-driven environment</li><li>Failure-safe</li></ul>"
            },
            {
              label: "Contribution",
              html:
                "<p>Modeled 3D asset props in Blender, optimized them, UV unwrapped and UV edited, and transferred them to Unity and placed them in their respective rooms.</p><p>Designed the UI/UX in Figma and Illustrator.</p>"
            }
          ],
          collaborators: [
            "Kirby T. Bilbao",
            "Ravyn Jude P. Besares",
            "Olivia Gale A. Gerochi"
          ],
          links: {
            "itch.io": "https://kirubiisfyne.itch.io/kontexto",
            Github: "https://github.com/kirubiisfyne/kontexto-repository"
          }
        }
      ]
    },
    {
      id: "graphic-design",
      label: "Graphic Design",
      items: [
        {
          title: "Piece 01",
          software: "Illustrator",
          type: "stack",
          image: "public/projects/graphic-design/piece-01/piece-01-cover.webp",
          description:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation.",
          renders: [
            "public/projects/graphic-design/piece-01/piece-01-full-01.webp"
          ]
        },
        {
          title: "Piece 02",
          software: "Photoshop",
          type: "stack",
          image: "public/projects/graphic-design/piece-02/piece-02-cover.webp",
          description:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
          renders: [
            "public/projects/graphic-design/piece-02/piece-02-full-01.webp"
          ]
        },
        {
          title: "Piece 03",
          software: "Illustrator",
          type: "stack",
          image: "public/projects/graphic-design/piece-03/piece-03-cover.webp",
          description:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.",
          renders: [
            "public/projects/graphic-design/piece-03/piece-03-full-01.webp"
          ]
        }
      ]
    },
    {
      id: "illustration",
      label: "Illustration",
      items: [
        {
          title: "Piece 01",
          software: "Clip Studio Paint",
          type: "image",
          image: "public/projects/illustration/piece-01/piece-01-main.webp",
          description:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
          renders: [
            "public/projects/illustration/piece-01/piece-01-main.webp"
          ]
        },
        {
          title: "Piece 02",
          software: "Clip Studio Paint",
          type: "image",
          image: "public/projects/illustration/piece-02/piece-02-main.webp",
          description:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
          renders: [
            "public/projects/illustration/piece-02/piece-02-main.webp"
          ]
        },
        {
          title: "Piece 03",
          software: "Clip Studio Paint",
          type: "image",
          image: "public/projects/illustration/piece-03/piece-03-main.webp",
          description:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Excepteur sint occaecat cupidatat non proident.",
          renders: [
            "public/projects/illustration/piece-03/piece-03-main.webp"
          ]
        }
      ]
    }
  ]
};
