# Diagrama de Arquitectura — HostalGest

```mermaid
flowchart TB
    subgraph Cliente["Cliente (Navegador)"]
        U["Usuario / Huésped"]
        SPA["React SPA<br/>(Vite + Tailwind CSS)<br/>Vercel"]
    end

    subgraph Cloud["AWS Free Tier"]
        subgraph EC2["Amazon EC2 (t3.micro)"]
            NGINX["Nginx<br/>(Reverse Proxy)"]
            PHP["PHP-FPM 8.2+"]
            LARAVEL["Laravel 11 API REST<br/>(Sanctum)"]
        end
        RDS["MySQL 8<br/>(Base de datos)"]
    end

    U -->|HTTPS| SPA
    SPA -->|HTTPS / JSON<br/>Authorization: Bearer| NGINX
    NGINX --> PHP
    PHP --> LARAVEL
    LARAVEL -->|Eloquent ORM| RDS