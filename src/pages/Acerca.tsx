import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCotizaciones } from '../lib/cotizaciones'
import { Fichas, plantillaDe } from '../components/Pizarra'
import Bandera from '../components/Bandera'
import Logo from '../components/Logo'

import { cotizacionVisible, miles, porUnidad, unidadDe } from '../lib/formato'

const valor = (moneda: string, n: number) => miles(cotizacionVisible(moneda, n))

const SQL = `-- Antes de guardar una operación, la base toma la
-- cotización vigente y calcula los guaraníes.
new.cotizacion := case when new.tipo = 'compra'
                       then v_compra else v_venta end;
new.monto_pyg  := round(new.monto_divisa * new.cotizacion);
new.cajero_id  := auth.uid();`

/** Presentación pública del proyecto, para quien llega desde un portafolio. */
export default function Acerca() {
  const { cotizaciones } = useCotizaciones({ enVivo: true })
  const filas = cotizaciones.filter((c) => c.moneda !== 'PYG')
  const plantilla = plantillaDe(filas.flatMap((c) => [valor(c.moneda, c.compra), valor(c.moneda, c.venta)]))

  useEffect(() => {
    document.title = 'Cambio CDE · Sistema para casas de cambio'
  }, [])

  return (
    <div className="acerca">
      <header className="acerca__barra">
        <div className="acerca__ancho fila entre">
          <Logo />
          <nav className="fila" aria-label="Accesos">
            <a href="https://github.com/williamzarza2003/cambio-cde" className="enlace">Código en GitHub</a>
            <Link to="/login" className="boton boton--primario">Probar la demo</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="acerca__portada">
          <div className="acerca__ancho acerca__portada-grilla">
            <div>
              <h1>Sistema de caja para casas de cambio de CDE.</h1>
              <p className="acerca__bajada">
                El cajero registra compras y ventas de dólares, reales, pesos y euros. Al final del día
                cuenta la plata y cierra la caja. Las cotizaciones salen en una pizarra para la TV del local.
              </p>
              <div className="fila">
                <Link to="/login" className="boton boton--primario boton--grande">Probar la demo</Link>
                <a href="/pantalla" className="boton boton--secundario boton--grande">Ver la pantalla TV</a>
              </div>
              <p className="suave chico">
                No hace falta registrarse. Entrás como cajero.
              </p>
            </div>

            <figure className="mini-tablero mini-tablero--grande" aria-label="Cotizaciones en vivo de la demo">
              <p className="mini-tablero__titulo">
                <span className="punto-vivo" aria-hidden="true" /> Cotizaciones de la demo, en vivo
              </p>
              <div className="mini-tablero__fila mini-tablero__fila--titulos" aria-hidden="true">
                <span />
                <span>Compra</span>
                <span>Venta</span>
              </div>
              {filas.map((c) => (
                <div key={c.moneda} className="mini-tablero__fila mini-tablero__fila--doble">
                  <span className="fila-moneda"><Bandera moneda={c.moneda} /> <span className="fila-moneda__codigo"><b>{c.moneda}</b>{unidadDe(c.moneda) > 1 && <small className="lote">{porUnidad(c.moneda)}</small>}</span></span>
                  <Fichas texto={valor(c.moneda, c.compra)} plantilla={plantilla} etiqueta={`Compra de ${c.nombre}: ${valor(c.moneda, c.compra)} guaraníes ${porUnidad(c.moneda)}`.trim()} />
                  <Fichas texto={valor(c.moneda, c.venta)} plantilla={plantilla} etiqueta={`Venta de ${c.nombre}: ${valor(c.moneda, c.venta)} guaraníes ${porUnidad(c.moneda)}`.trim()} />
                </div>
              ))}
              {!filas.length && <p className="mini-tablero__vacio">Conectando con la base…</p>}
            </figure>
          </div>
        </section>

        <section className="acerca__seccion">
          <div className="acerca__ancho">
            <h2>Cómo se ve</h2>
            <div className="capturas">
              <figure>
                <img src="/capturas/operacion.webp" alt="Panel del cajero con una venta de dólares cargada y el total en guaraníes en grande" width={1200} height={750} loading="lazy" />
                <figcaption>
                  <strong>Operaciones.</strong> El cajero carga la compra o la venta con el teclado y ve el total en
                  guaraníes antes de registrarla.
                </figcaption>
              </figure>
              <figure>
                <img src="/capturas/pantalla.webp" alt="Pizarra de cotizaciones en la TV, con fichas que giran cuando cambia un precio" width={1200} height={675} loading="lazy" />
                <figcaption>
                  <strong>Pizarra para la TV.</strong> Se abre sin login. Una ficha gira solo cuando cambia
                  la cotización.
                </figcaption>
              </figure>
              <figure>
                <img src="/capturas/arqueo.webp" alt="Ticket de cierre de caja con lo esperado, lo contado y la diferencia de cada moneda" width={1100} height={726} loading="lazy" />
                <figcaption>
                  <strong>Arqueo.</strong> Para cerrar la caja se cuenta el efectivo. Sale un ticket de 80 mm con lo que
                  sobra o falta.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="acerca__seccion acerca__seccion--oscura">
          <div className="acerca__ancho acerca__decisiones">
            <div>
              <h2>Decisiones técnicas</h2>
              <dl className="decisiones">
                <div>
                  <dt>La plata se calcula en PostgreSQL</dt>
                  <dd>
                    Un trigger toma la cotización vigente y calcula el total en guaraníes. El navegador solo
                    muestra un estimado, así nadie puede cambiar un monto desde la consola.
                  </dd>
                </div>
                <div>
                  <dt>Row Level Security en todas las tablas</dt>
                  <dd>
                    El cajero registra operaciones. Solo el administrador carga cotizaciones y anula. La
                    pantalla TV puede leer las cotizaciones sin sesión, nada más.
                  </dd>
                </div>
                <div>
                  <dt>Nada se borra</dt>
                  <dd>
                    Anular una operación no la borra: se cargan los mismos movimientos al revés. Para abrir o
                    cerrar la caja hay que cargar el conteo de efectivo.
                  </dd>
                </div>
              </dl>
            </div>
            <figure className="codigo">
              <figcaption>supabase/schema.sql · preparar_operacion()</figcaption>
              <pre><code>{SQL}</code></pre>
            </figure>
          </div>
        </section>

        <section className="acerca__seccion">
          <div className="acerca__ancho acerca__cierre">
            <div>
              <h2>Stack</h2>
              <p>React 19, TypeScript, Vite, React Router, Supabase (PostgreSQL, Auth, RLS) y Vercel.</p>
            </div>
            <div>
              <h2>Quién lo hizo</h2>
              <p>
                Lo hice yo, William Zarza. Estudio Ingeniería en Informática en la Universidad Privada del Este.{' '}
                <a className="enlace" href="https://github.com/williamzarza2003">GitHub</a> ·{' '}
                <a className="enlace" href="https://www.linkedin.com/in/william-zarza-293792451/">LinkedIn</a>
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
