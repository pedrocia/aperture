# Aperture — primeira integração full stack

## Componentes
- React 18 + Vite
- Spring Boot 3.5.16 / Java 17
- PostgreSQL 17 em Docker
- MinIO em Docker
- Flyway
- Spring Security + JWT

## Subir a infraestrutura
```cmd
docker compose up -d
```

- PostgreSQL: `localhost:5432`
- MinIO API: `http://localhost:9000`
- MinIO Console: `http://localhost:9001`
- MinIO login: `apertureadmin` / `apertureadmin123`

## Rodar o backend
Abra `backend` na IDE e execute `ApertureApplication`, ou use Maven:
```cmd
cd backend
mvn spring-boot:run
```

Swagger: `http://localhost:8080/swagger-ui.html`

## Rodar o frontend
```cmd
cd frontend\aperture-frontend
npm install
npm run dev
```

## Fluxos já conectados
- cadastro real;
- login JWT;
- upload multipart;
- imagem armazenada no MinIO;
- post armazenado no PostgreSQL e vinculado ao usuário autenticado;
- feed cronológico real;
- perfil exibindo apenas posts do username autenticado;
- detalhes do post e EXIF;
- categorias iniciais.

## Próximo incremento
- likes e comentários reais;
- follow/unfollow;
- interesses e equipamentos do usuário;
- seed amplo de fotógrafos e imagens;
- pontuação personalizada do feed.
