# Tratamiento del perro: cómo subirlo a Vercel

La app guarda lo que se marca en una base de datos gratuita (Upstash Redis), así que tu mamá y tú ven lo mismo en sus celulares. Para entrar hay que poner un **código de la familia**, que tú eliges.

## 1. Subir el proyecto

Abre una terminal en esta carpeta y ejecuta:

```
npx vercel
```

- La primera vez te pide iniciar sesión en Vercel (se abre el navegador).
- Responde que sí a crear un proyecto nuevo y deja las opciones que te propone.

## 2. Conectar la base de datos

1. Entra a vercel.com y abre el proyecto.
2. Ve a la pestaña **Storage** y elige **Create Database**.
3. Elige **Upstash for Redis**, plan gratuito, y conéctala a este proyecto.

Con esto se agregan solas las variables `KV_REST_API_URL` y `KV_REST_API_TOKEN`.

## 3. Poner el código de la familia

1. En el proyecto, ve a **Settings** y luego a **Environment Variables**.
2. Agrega una variable con nombre `APP_PIN`.
3. Como valor, pon el código que van a usar, por ejemplo una palabra o unos números que solo sepan ustedes.

## 4. Publicar la versión final

```
npx vercel --prod
```

Vercel te da un enlace del tipo `https://tratamiento-perro.vercel.app`. Mándaselo a tu mamá junto con el código.

## 5. En cada celular

- Abre el enlace, escribe tu nombre ("Karen", "Mamá") y el código.
- Para tenerla como app, agrégala a la pantalla de inicio:
  - **Android (Chrome):** menú ⋮ → "Agregar a la pantalla principal".
  - **iPhone (Safari):** botón compartir → "Agregar a inicio".
- Para los recordatorios, toca **Descargar calendario** en la sección *Horarios y avisos* y agrégalo al calendario del celular. Esto hay que hacerlo en cada celular.

## Si algo falla

- **"Ese código no es correcto":** revisa `APP_PIN` en Vercel. Si lo cambiaste, vuelve a ejecutar `npx vercel --prod`.
- **No se guarda nada:** revisa que la base de datos de Upstash esté conectada al proyecto y vuelve a publicar con `npx vercel --prod`.
