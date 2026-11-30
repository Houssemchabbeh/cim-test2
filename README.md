# API Étudiants / Cours

API REST NestJS + TypeORM qui gère des étudiants, des cours et les inscriptions
des étudiants aux cours.

**Stack :** NestJS 12 · TypeORM · PostgreSQL (Docker) ou SQLite · Swagger · class-validator

## La relation many-to-many

Un étudiant suit plusieurs cours et un cours accueille plusieurs étudiants.
Au lieu d'un `@ManyToMany` avec `@JoinTable`, la relation est **transformée en une
entité à part entière**, `CoursEtudiant`, reliée par deux relations
`OneToMany` / `ManyToOne` :

```mermaid
erDiagram
    ETUDIANT ||--o{ COURS_ETUDIANT : "possède"
    COURS ||--o{ COURS_ETUDIANT : "possède"

    ETUDIANT {
        int id PK
        string nom
        string prenom
        string email UK
        date dateNaissance "nullable"
        datetime createdAt
    }
    COURS_ETUDIANT {
        int id PK
        int etudiantId FK
        int coursId FK
        float note "nullable"
        datetime dateInscription
    }
    COURS {
        int id PK
        string code UK
        string titre
        text description "nullable"
        int credits
        datetime createdAt
    }
```

| Côté | Relation | Propriété |
|---|---|---|
| `Etudiant` → `CoursEtudiant` | `@OneToMany` | `etudiant.inscriptions` |
| `Cours` → `CoursEtudiant` | `@OneToMany` | `cours.inscriptions` |
| `CoursEtudiant` → `Etudiant` | `@ManyToOne` | `coursEtudiant.etudiant` |
| `CoursEtudiant` → `Cours` | `@ManyToOne` | `coursEtudiant.cours` |

Pourquoi une entité de jointure :

- elle porte ses propres données : `note` et `dateInscription` ;
- elle a son propre CRUD : `/cours-etudiant` ;
- `@Unique(['etudiantId', 'coursId'])` empêche une double inscription ;
- `onDelete: 'CASCADE'` supprime les inscriptions avec l'étudiant ou le cours.

## Les entités

### Etudiant

Code : [etudiant.entity.ts](src/etudiants/entities/etudiant.entity.ts)

![Entité Etudiant](docs/images/etudiant-entity.png)

### Cours

Code : [cours.entity.ts](src/cours/entities/cours.entity.ts)

![Entité Cours](docs/images/cours-entity.png)

### CoursEtudiant (entité de jointure)

Code : [cours-etudiant.entity.ts](src/cours-etudiant/entities/cours-etudiant.entity.ts)

![Entité CoursEtudiant](docs/images/cours-etudiant-entity.png)

## Lancer le projet

Prérequis : Node.js, npm et Docker.

```bash
npm install
cp .env.example .env
npm run db:up        # démarre PostgreSQL dans Docker
npm run start:dev    # démarre l'API
```

- Swagger : http://localhost:3000/api
- API : http://localhost:3000

Sans Docker : mettre `DB_TYPE=sqlite` dans `.env` et ignorer `npm run db:up`.

## Endpoints

| Action | Etudiant | Cours | CoursEtudiant |
|---|---|---|---|
| Créer | `POST /etudiants` | `POST /cours` | `POST /cours-etudiant` |
| Lister | `GET /etudiants` | `GET /cours` | `GET /cours-etudiant` |
| Consulter | `GET /etudiants/:id` | `GET /cours/:id` | `GET /cours-etudiant/:id` |
| Modifier | `PATCH /etudiants/:id` | `PATCH /cours/:id` | `PATCH /cours-etudiant/:id` |
| Supprimer | `DELETE /etudiants/:id` | `DELETE /cours/:id` | `DELETE /cours-etudiant/:id` |

Exemple, inscrire l'étudiant 1 au cours 1 :

```json
POST /cours-etudiant
{ "etudiantId": 1, "coursId": 1, "note": 15.5 }
```

## Tester

API démarrée, dans un second terminal (nécessite `bash`, par exemple Git Bash) :

```bash
npm run test:smoke
```

Le script effectue 25 vérifications : CRUD des trois entités, validation,
doublons et suppression en cascade.

## Structure

```
src/
├── main.ts             # bootstrap, ValidationPipe, Swagger
├── app.module.ts       # configuration et connexion TypeORM
├── etudiants/          # entity, dto, service, controller, module
├── cours/              # entity, dto, service, controller, module
└── cours-etudiant/     # entity, dto, service, controller, module
```

`synchronize: true` crée les tables automatiquement en développement ; utiliser
des migrations en production.
