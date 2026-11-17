import React, { useState } from 'react'

export const PrimerComponente = () => {

    //let nombre = "Ángel";
    let web = "Página web de Ángel"
    let cursos = ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js'];

    const [nombre, setNombre] = useState("Ángel");

    const cambiarNombre = (nombreNuevo) => {
        setNombre(nombreNuevo);
        console.log(nombre);
    }

    return (
        <div>
            <h1>Mi Primer Componente</h1>
            <p>Este es un texto en mi primer componente</p>
            <p>Mi nombre es: <strong className={nombre.length >= 4 ? 'verde' : 'rojo'}>{nombre}</strong></p>
            <p>La página web es: {web}</p>

            <input type="text" onChange={e => cambiarNombre(e.target.value)} placeholder='Escribe tu nombre' />

            <button onClick={e => {
                console.log('El valor guardado en tu estado es:', nombre);
            }}>Mostrar valor de estado</button>

            <button onClick={e => cambiarNombre("ANGEL ALHAMBRA")}>Boton</button>

            <h2>Listado de cursos</h2>
            <ul>
                {cursos.map(function (curso, index) {
                    return (
                        <li key={index}>{curso}</li>
                    )
                })}
            </ul>
        </div>
    )
}
