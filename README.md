# Sistema de Atendimento Médico

Projeto colaborativo desenvolvido em equipe no curso de **Análise e Desenvolvimento de Sistemas (Unifacisa)** para gestão de agendamentos e atendimentos de uma clínica médica, com controle de acesso por perfis (**Secretaria**, **Médico** e **Paciente**).

O repositório reúne em uma estrutura unificada o banco de dados MySQL compartilhado, o módulo **Java (POO/DAO)**, a **API REST em Node.js/Express** e a interface web em **React + Vite**.

---

## 📁 Estrutura do Projeto

```text
atendimento-medico/
├── banco/             # schema.sql e dados.sql (banco MySQL compartilhado)
├── poo/               # Módulo Java 17 (POO, padrão DAO, JDBC, jBCrypt e testes JUnit 5)
├── backend/           # API REST em Node.js + Express + MySQL2 + JWT + bcryptjs
├── frontend/          # Interface web SPA em React + Vite + React Router + Axios
├── docker-compose.yml # Container MySQL para ambiente local
└── .env.example       # Modelo de variáveis de ambiente
```

---

## 🛠️ Tecnologias Utilizadas

- **Módulo POO:** Java 17, Maven, JDBC (`mysql-connector-j`), `jbcrypt`, JUnit 5
- **Backend REST:** Node.js, Express 5, `mysql2`, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Frontend Web:** React 19, Vite 8, React Router 7, Axios, React Icons
- **Banco de Dados & Infra:** MySQL, Docker & Docker Compose

---

## 🚀 Como Executar o Projeto

### 1. Clonar o repositório
```bash
git clone https://github.com/Jlsnet0/atendimento-medico.git
cd atendimento-medico
```

### 2. Subir e inicializar o banco de dados (MySQL via Docker)
Configure o arquivo `.env` na raiz com base no `.env.example` e inicie o container:

```bash
docker compose up -d
docker cp banco/schema.sql mysql-atendimento-medico:/var/lib/mysql/schema.sql
docker cp backend/dados/dados.sql mysql-atendimento-medico:/var/lib/mysql/dados.sql
docker exec -it mysql-atendimento-medico sh
```

Dentro do container, crie o esquema:
```bash
cd /var/lib/mysql
mysql -u root -p < schema.sql
```

### 3. Configurar e iniciar o Back-end (API REST)
Crie o arquivo `backend/.env` baseado em `backend/.env.example`, instale as dependências e inicie o servidor (disponível em `http://localhost:5000`):

```bash
cd backend
npm install
npm run dev
```

### 4. Popular usuários iniciais via API (Postman ou `curl`)
Com o backend rodando, cadastre os usuários iniciais dos perfis `secretaria`, `medico` e `paciente`:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Marta Oliveira",
    "email": "marta.secretaria@clinica.com",
    "password": "123456",
    "role": "secretaria"
  }'

curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Carlos Mendes",
    "email": "carlos.mendes@clinica.com",
    "password": "123456",
    "role": "medico"
  }'

curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dra. Helena Souza",
    "email": "helena.souza@clinica.com",
    "password": "123456",
    "role": "medico"
  }'

curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao.silva@email.com",
    "password": "123456",
    "role": "paciente"
  }'

curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maria Santos",
    "email": "maria.santos@email.com",
    "password": "123456",
    "role": "paciente"
  }'

curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Pedro Lima",
    "email": "pedro.lima@email.com",
    "password": "123456",
    "role": "paciente"
  }'
```

Em seguida, carregue os dados complementares dentro do container MySQL:
```bash
cd /var/lib/mysql
mysql -u api -p atendimento_medico < dados.sql
```

### 5. Iniciar o Front-end (React + Vite)
Em outro terminal, acesse a pasta `frontend/`, instale as dependências e inicie o servidor de desenvolvimento (disponível em `http://localhost:5173`):

```bash
cd frontend
npm install
npm run dev
```

> Por padrão, o front-end consome a API em `http://localhost:5000/api`. Caso precise apontar para outra URL, defina `VITE_API_URL` no arquivo `frontend/.env`.

### 6. Módulo Java (POO / DAO)
O módulo Java está documentado em [`poo/README.md`](./poo/README.md) e conta com camadas `model`, `dao`, `service`, `db`, `exception` e testes com **JUnit 5**:

```bash
cd poo
mvn test
```
