document.getElementById("btnEntrar").onclick = function() {
    
    const edad = ">=18";

    let user = document.getElementById("edad").value;
    let mensaje = document.getElementById("mensaje");

    if (edad === user && user >= 18) {
        mensaje.innerHTML = "Acceso Concedido, eres mayor de edad";
        mensaje.style.color = "green";
    } else {
        mensaje.innerHTML = "eres menor de edad, no puedes entrar";
        mensaje.style.color = "red";
    }
};