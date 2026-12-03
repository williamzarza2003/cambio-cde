# Cambio CDE · Sistema para casa de cambios

[English below](#english)

Sistema de caja para una casa de cambios de Ciudad del Este. El cajero registra compras y ventas de divisas, abre y cierra la caja contando el efectivo, y las cotizaciones se muestran en la TV del local.

Demo: https://cambio-cde-delta.vercel.app  
Usuario demo (rol cajero): `demo@cambiocde.com` · contraseña `demo1234`  
Pantalla TV pública: https://cambio-cde-delta.vercel.app/pantalla  
La base de la demo es compartida: lo que cargues lo ven los demás visitantes. El usuario demo no puede anular operaciones, cargar cotizaciones ni cambiar su contraseña.  
Presentación del proyecto: https://cambio-cde-delta.vercel.app/acerca

![Pizarra de cotizaciones en la TV del local, con fichas que giran](public/capturas/pantalla.webp)

| Panel del cajero | Cierre de caja con ticket de arqueo |
| --- | --- |
| ![Panel del cajero con una venta de dólares cargada](public/capturas/operacion.webp) | ![Arqueo de cierre con ticket de 80 mm](public/capturas/arqueo.webp) |

## Qué hace

- Login con dos roles, `admin` y `cajero`, con Supabase Auth.
- Cotizaciones: el admin carga la compra y la venta de USD, BRL, ARS y EUR. Queda el historial y las operaciones usan siempre la última. El peso argentino se carga y se muestra por cada 100 ARS (₲ 440 en vez de ₲ 4,40), como en las pizarras de la calle. En la base se guarda por unidad.
- Operaciones: compra o venta de divisas, con el cliente si hace falta. El total en guaraníes lo calcula la base de datos con la cotización vigente, no el navegador.
- Caja: para abrirla se cuenta el efectivo de cada moneda. Ya viene cargado lo que se contó en el último cierre. Para cerrarla se vuelve a contar y el sistema muestra lo esperado, lo contado y la diferencia, con un ticket para imprimir.
- Anulación: solo la hace el admin. Revierte los movimientos de caja y no se puede deshacer.
- Pantalla TV (`/pantalla`): una pizarra 16:9 como las de las casas de cambio del centro de CDE. Las fichas giran solo cuando cambia una cotización. Tiene reloj, modo pantalla completa y el cursor se esconde solo. Se actualiza apenas se carga una cotización, con Supabase Realtime. Si se corta la conexión, vuelve a consultar cada 60 segundos hasta reconectar. Los títulos y las fichas usan la misma grilla (subgrid) y el tamaño de las fichas sale del espacio de la pantalla (container queries). Así llenan la TV con 2 o con 6 monedas.
- Panel del cajero: atajos de teclado (`Alt+V` venta, `Alt+C` compra, `Alt+1…4` moneda, `Alt+M` monto). El total en guaraníes se ve en grande. Compra y venta se distinguen con texto e ícono, no solo con color. Las tablas se apilan en el celular.
- Comprobantes con formato de ticket térmico de 80 mm, para imprimir.
- Presentación (`/acerca`): qué es el sistema, capturas y decisiones técnicas. Si entrás sin sesión, la raíz te lleva ahí. En el login hay un botón para entrar con la cuenta demo.

## Tecnologías

React 19 · TypeScript · Vite · React Router · Supabase (PostgreSQL, Auth, Row Level Security) · Vercel

## Diseño

Saqué la idea de las pizarras de cotizaciones que tienen en la vereda las casas de cambio de CDE: números ámbar sobre fondo negro y fichas que giran. Eso está en la pantalla TV, el login y la presentación. El panel del cajero es más simple, porque es para trabajar todo el día: IBM Plex Sans con números tabulares, IBM Plex Mono para los montos y Barlow Condensed para la marca y la pizarra.

## Decisiones técnicas

- Los cálculos de plata se hacen en PostgreSQL. Un trigger toma la cotización vigente y calcula el monto en guaraníes. Otro registra los movimientos de caja. Así nadie puede cambiar un monto desde el navegador.
- Row Level Security en todas las tablas. El cajero registra operaciones. Solo el admin carga cotizaciones y anula. La pantalla TV lee las cotizaciones sin login.
- La caja se abre y se cierra solo con funciones (`abrir_caja`, `cerrar_caja`). No se puede cerrar sin cargar el conteo.
- Tiempo real con respaldo. La pantalla escucha los `INSERT` en `cotizaciones`. Mientras no llega el primer evento, o si el canal se cae, consulta cada 60 s. Cuando Realtime anda, solo recarga cada 5 minutos por las dudas. Realtime usa la misma política RLS de lectura pública que ya estaba.
- Los saldos de cada caja salen de una vista (`saldos_caja`) que suma los movimientos. Una anulación no borra nada: carga los mismos movimientos al revés.

## Correrlo en tu máquina

Requisitos: Node.js 20+ y un proyecto gratuito en [Supabase](https://supabase.com).

1. En Supabase › SQL Editor ejecutá, en orden, `supabase/schema.sql`, `supabase/02_saldos_caja.sql` y `supabase/04_realtime.sql` (habilita el tiempo real de la pizarra). `03_proteger_demo.sql` es opcional: bloquea cambios al usuario demo.
2. En Authentication › Users creá tu usuario y hacelo admin:
   ```sql
   update public.perfiles set rol = 'admin' where id = (select id from auth.users where email = 'TU_EMAIL');
   ```
3. Copiá `.env.example` como `.env.local` y completá la URL y la anon key (Project Settings › API).
4. Instalá y arrancá:
   ```bash
   npm install
   npm run dev
   ```
5. Tests (formato de las cotizaciones): `npm test`.

## Estructura

```
src/
  components/   Layout, Arqueo, Ticket, Pizarra (fichas split-flap), Bandera y Logo
  context/      Sesión, perfil del usuario y avisos (toast)
  lib/          Cliente de Supabase, hooks y formato de montos
  pages/        Login, Nueva operación, Cotizaciones, Pantalla TV y Acerca
supabase/       Esquema, triggers, políticas RLS y funciones de caja
```

## Autor

William Zarza. Estudio Ingeniería en Informática en la Universidad Privada del Este.
[GitHub](https://github.com/williamzarza2003) · [LinkedIn](https://www.linkedin.com/in/william-zarza-293792451/)

---

## English

Cambio CDE is a cash register app for a currency exchange shop in Ciudad del Este, Paraguay. The cashier records when the shop buys or sells foreign currency. The cash drawer opens and closes with a cash count. The exchange rates show on a TV in the shop.

Demo: https://cambio-cde-delta.vercel.app  
Demo user (cashier role): `demo@cambiocde.com` · password `demo1234`  
TV board: https://cambio-cde-delta.vercel.app/pantalla  
Project page: https://cambio-cde-delta.vercel.app/acerca  
The demo database is shared. Other visitors can see what you add. The demo user cannot void operations, load rates or change its password.

### What it does

- Login with two roles, `admin` and `cajero` (cashier), with Supabase Auth.
- Rates: the admin loads buy and sell rates for USD, BRL, ARS and EUR. The app keeps the history and always uses the last rate. Argentine pesos are shown per 100 ARS, like on the street boards. The database keeps guaraníes per unit.
- Operations: buy or sell foreign currency, with an optional customer. The database calculates the total in guaraníes, not the browser.
- Cash drawer: to open it, the cashier counts the cash of each currency. To close it, the cashier counts again and the app shows the expected amount, the counted amount and the difference. There is a ticket to print.
- Void: only the admin can do it. It reverses the cash movements and it cannot be undone.
- TV board (`/pantalla`): a 16:9 board like the ones in front of the exchange shops in CDE. A tile flips only when a rate changes. It has a clock and a full screen button. It updates with Supabase Realtime. If the connection drops, it checks again every 60 seconds. The tiles use CSS subgrid and container queries, so they fill the TV with 2 or 6 currencies.
- Cashier panel: keyboard shortcuts (`Alt+V` sell, `Alt+C` buy, `Alt+1…4` currency, `Alt+M` amount). Buy and sell use text and an icon, not only color. Tables stack on mobile.
- Receipts look like an 80 mm thermal ticket.

### Technical decisions

- Money is calculated in PostgreSQL. A trigger takes the current rate and calculates the amount in guaraníes. Nobody can change an amount from the browser.
- Row Level Security on every table. The cashier records operations. Only the admin loads rates and voids. The TV board can read rates without login.
- The drawer opens and closes only with database functions (`abrir_caja`, `cerrar_caja`). You cannot close it without the cash count.
- A void does not delete data. It adds the same movements in reverse.

Stack: React 19, TypeScript, Vite, React Router, Supabase (PostgreSQL, Auth, Row Level Security, Realtime), Vercel, Vitest.

### Run it

1. Create a free project in [Supabase](https://supabase.com). In the SQL Editor run `supabase/schema.sql`, `supabase/02_saldos_caja.sql` and `supabase/04_realtime.sql`, in that order. `03_proteger_demo.sql` is optional: it blocks changes to the demo user.
2. Create your user in Authentication › Users and make it admin with the SQL query in the Spanish section.
3. Copy `.env.example` to `.env.local` and add your URL and anon key.
4. Run `npm install` and `npm run dev`. Tests: `npm test`.

Author: William Zarza, Computer Engineering student at Universidad Privada del Este · [GitHub](https://github.com/williamzarza2003) · [LinkedIn](https://www.linkedin.com/in/william-zarza-293792451/)
