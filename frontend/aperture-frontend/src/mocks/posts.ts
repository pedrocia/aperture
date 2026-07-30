export interface Post {
  id: number;
  usuario: string;
  avatar: string;
  imagem: string;
  legenda: string;
  curtidas: number;
  comentarios: number;
  data: string;
  exif?: {
    camera: string;
    lente: string;
    abertura: string;
    iso: number;
    tempo: string;
  };
  comentariosMock?: {
    id: number;
    usuario: string;
    avatar: string;
    texto: string;
    data: string;
  }[];
}

export const postsMock: Post[] = [
  {
    id: 1,
    usuario: "Ana Fotos",
    avatar: "https://i.pravatar.cc/150?img=1",
    imagem: "https://picsum.photos/seed/1/600/400",
    legenda: "Nascer do sol na cidade",
    curtidas: 42,
    comentarios: 8,
    data: "2026-07-15T08:00:00Z",
    exif: {
      camera: "Nikon Z6 II",
      lente: "24-70mm f/2.8",
      abertura: "f/8",
      iso: 100,
      tempo: "1/125s"
    },
    comentariosMock: [
      {
        id: 1,
        usuario: "João Silva",
        avatar: "https://i.pravatar.cc/150?img=2",
        texto: "Que foto incrível!",
        data: "2026-07-15T09:00:00Z"
      },
      {
        id: 2,
        usuario: "Maria Oliveira",
        avatar: "https://i.pravatar.cc/150?img=3",
        texto: "Adorei a composição!",
        data: "2026-07-15T10:30:00Z"
      }
    ]
  },
  {
    id: 2,
    usuario: "João Silva",
    avatar: "https://i.pravatar.cc/150?img=2",
    imagem: "https://picsum.photos/seed/2/600/400",
    legenda: "Composição em luz natural.",
    curtidas: 28,
    comentarios: 3,
    data: "2026-07-14T14:30:00Z",
    exif: {
      camera: "Canon EOS R5",
      lente: "85mm f/1.2",
      abertura: "f/2.8",
      iso: 400,
      tempo: "1/250s"
    },
    comentariosMock: [
      {
        id: 3,
        usuario: "Pedro Santos",
        avatar: "https://i.pravatar.cc/150?img=4",
        texto: "Luz perfeita!",
        data: "2026-07-14T15:00:00Z"
      }
    ]
  },
  {
    id: 3,
    usuario: "Carla Lima",
    avatar: "https://i.pravatar.cc/150?img=5",
    imagem: "https://picsum.photos/seed/3/600/400",
    legenda: "Caminhando pela natureza.",
    curtidas: 15,
    comentarios: 2,
    data: "2026-07-13T20:00:00Z",
    exif: {
      camera: "Sony A7 III",
      lente: "35mm f/1.8",
      abertura: "f/2.0",
      iso: 200,
      tempo: "1/60s"
    },
    comentariosMock: []
  }
];