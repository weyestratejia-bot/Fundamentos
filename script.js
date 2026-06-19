function cambiar() {

    let nombre = document.getElementById("nombre").value;

    if (nombre === "") {
        alert("no puedes cambiar tu nombre we");
    } else {
        document.getElementById("titulo").innerHTML = "Hola " + nombre;
        document.getElementById("titulo").style.color = "blue";
    }
}

function cambiarTexto() {
    document.getElementById("texto").innerHTML = "Texto cambiado ";
}


function escribir() {

    let texto = document.getElementById("entrada").value;

    document.getElementById("mensaje").innerHTML = texto;
}