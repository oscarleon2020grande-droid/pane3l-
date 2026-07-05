import {
    db,
    storage,
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    getDoc,
    ref,
    uploadBytes,
    getDownloadURL
} from "../firebase.js";
let productosGlobal = [];
let pedidos = []; // 👈 IMPORTANTE
let clientes = [];
let pendientes = 0;

// ===========================
// VARIABLES
// ===========================
const buscar = document.getElementById("buscar");
const tabla = document.getElementById("tablaProductos");
const modal = document.getElementById("modal");
const btnNuevo = document.getElementById("btnNuevo");
const cerrar = document.getElementById("cerrar");
const form = document.getElementById("formProducto");

let editando = false;
let idEditar = null;



const menu = document.querySelectorAll(".menu");

const productosSeccion = document.getElementById("productosSeccion");
const pedidosSeccion = document.getElementById("pedidosSeccion");
const promocionesSeccion = document.getElementById("promocionesSeccion");
const categoriasSeccion = document.getElementById("categoriasSeccion");
// ===========================
// ABRIR MODAL
// ===========================
btnNuevo.onclick = () => {
    editando = false;
    idEditar = null;
    form.reset();
    modal.classList.add("active");
};


// ===========================
// CERRAR MODAL
// ===========================
cerrar.onclick = () => {
    modal.classList.remove("active");
};

modal.onclick = (e) => {
    if (e.target === modal) {
        modal.classList.remove("active");
    }
};


// ===========================
// RENDER TABLA
// ===========================
function renderTabla(lista) {
    tabla.innerHTML = "";

    lista.forEach((p) => {
        tabla.innerHTML += `
        <tr>
            <td><img src="${p.imagen}" width="70"></td>
            <td>${p.nombre}</td>
            <td>${p.categoria}</td>
            <td>$${p.precio}</td>
            <td>${p.stock}</td>
            <td>
                <button class="btnEditar" onclick="editarProducto('${p.id}')">Editar</button>
                <button class="btnEliminar" onclick="eliminarProducto('${p.id}')">Eliminar</button>
            </td>
        </tr>`;
    });
}


// ===========================
// FIREBASE REALTIME
// ===========================
onSnapshot(collection(db, "productos"), (snapshot) => {

    productosGlobal = [];

    let ofertas = 0;

    snapshot.forEach((docu) => {
        const p = docu.data();
        p.id = docu.id;

        productosGlobal.push(p);

        if (p.oferta) ofertas++;
    });

    document.getElementById("totalProductos").innerText = snapshot.size;
    document.getElementById("totalOfertas").innerText = ofertas;

    renderTabla(productosGlobal);
    renderPromociones();
});


// ===========================
// BUSCADOR
// ===========================
buscar.addEventListener("keyup", () => {

    const texto = buscar.value.toLowerCase();

    const filtrados = productosGlobal.filter(p =>
        p.nombre.toLowerCase().includes(texto) ||
        p.categoria.toLowerCase().includes(texto)
    );

    renderTabla(filtrados);
});


// ===========================
// ELIMINAR
// ===========================
window.eliminarProducto = async (id) => {

    const confirmar = confirm("¿Eliminar producto?");
    if (!confirmar) return;

    await deleteDoc(doc(db, "productos", id));
};


// ===========================
// EDITAR
// ===========================
window.editarProducto = async (id) => {

    editando = true;
    idEditar = id;

    const documento = await getDoc(doc(db, "productos", id));
    const p = documento.data();

    document.getElementById("nombre").value = p.nombre;
    document.getElementById("descripcion").value = p.descripcion;
    document.getElementById("precio").value = p.precio;
    document.getElementById("precioAnterior").value = p.precioAnterior;
    document.getElementById("stock").value = p.stock;
    document.getElementById("categoria").value = p.categoria;
    document.getElementById("oferta").checked = p.oferta;

    document.getElementById("tituloModal").innerText = "Editar Producto";

    modal.classList.add("active");
};


// ===========================
// GUARDAR PRODUCTO
// ===========================
form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const nombre = document.getElementById("nombre").value;
    const descripcion = document.getElementById("descripcion").value;
    const precio = Number(document.getElementById("precio").value);
    const precioAnterior = Number(document.getElementById("precioAnterior").value);
    const stock = Number(document.getElementById("stock").value);
    const categoria = document.getElementById("categoria").value;
    const oferta = document.getElementById("oferta").checked;

    const archivo = document.getElementById("imagen").files[0];

    

    // =========================
    // SUBIR IMAGEN
    // =========================
    let urlImagen = "";

if (archivo) {
    urlImagen = prompt("Pega la URL de la imagen (imgur, postimages, etc)");
}


    // =========================
    // NUEVO PRODUCTO
    // =========================
    if (!editando) {

        await addDoc(collection(db, "productos"), {
            nombre,
            descripcion,
            precio,
            precioAnterior,
            stock,
            categoria,
            oferta,
            imagen: urlImagen
        });

    } else {

        const datos = {
            nombre,
            descripcion,
            precio,
            precioAnterior,
            stock,
            categoria,
            oferta
        };

        if (urlImagen !== "") {
            datos.imagen = urlImagen;
        }

        await updateDoc(doc(db, "productos", idEditar), datos);
    }

    modal.classList.remove("active");
    form.reset();
});


// ===========================
// PREVIEW IMAGEN
// ===========================
const preview = document.getElementById("preview");

document.getElementById("imagen").addEventListener("change", (e) => {

    const archivo = e.target.files[0];
    if (!archivo) return;

    preview.src = URL.createObjectURL(archivo);
    preview.style.display = "block";
});
menu.forEach(item=>{

    item.onclick=()=>{

        menu.forEach(i=>i.classList.remove("activo"));

        item.classList.add("activo");

        productosSeccion.style.display="none";
        pedidosSeccion.style.display="none";
        promocionesSeccion.style.display="none";
        categoriasSeccion.style.display="none";

        const seccion=item.dataset.seccion;

        if(seccion==="productos")
            productosSeccion.style.display="block";

        if(seccion==="pedidos")
            pedidosSeccion.style.display="block";

        if(seccion==="promociones")
            promocionesSeccion.style.display="block";

        if(seccion==="categorias")
            categoriasSeccion.style.display="block";

    };

});
function renderPedidos(lista){

    const tabla = document.getElementById("tablaPedidos");
    tabla.innerHTML = "";

    lista.forEach((pedido) => {

        let productosHTML = "";

        pedido.productos.forEach(p => {
            const precio = precioFinal(p);

            productosHTML += `
                <div style="display:flex;gap:10px;align-items:center;margin-bottom:6px;">
                    <img src="${p.imagen}" width="40">
                    <div>
                        <b>${p.nombre}</b><br>
                        Cant: ${p.cantidad}<br>
                        Precio unit: $${precio.toFixed(2)}<br>
                        Subtotal: $${(precio * p.cantidad).toFixed(2)}
                    </div>
                </div>
            `;
        });

        tabla.innerHTML += `
        <tr>
            <td>
                <b>${pedido.cliente}</b><br>
                ${pedido.direccion}
                <hr>
                ${productosHTML}
            </td>

            <td>${pedido.telefono}</td>

            <td><b>$${calcularTotalPedido(pedido).toFixed(2)}</b></td>

            <td>
                <select onchange="cambiarEstado('${pedido.id}',this.value)">
                    <option ${pedido.estado=="Pendiente"?"selected":""}>Pendiente</option>
                    <option ${pedido.estado=="Preparando"?"selected":""}>Preparando</option>
                    <option ${pedido.estado=="En camino"?"selected":""}>En camino</option>
                    <option ${pedido.estado=="Entregado"?"selected":""}>Entregado</option>
                    <option ${pedido.estado=="Cancelado"?"selected":""}>Cancelado</option>
                </select>
            </td>

            <td>
                <button onclick="verPedido('${pedido.id}')">Ver</button>
                <button onclick="eliminarPedido('${pedido.id}')">Eliminar</button>
            </td>
        </tr>`;
    });
}
onSnapshot(collection(db,"pedidos"), snapshot => {

    pedidos = []; // OK (solo reset)

    let ventas = 0;
    let pendientes = 0;
    let clientes = [];

    snapshot.forEach(docu=>{

        const pedido=docu.data();

        pedido.id=docu.id;

        pedidos.push(pedido);

        ventas += calcularTotalPedido(pedido);
if(pedido.estado=="Pendiente")
    pendientes++;

if(!clientes.includes(pedido.telefono))
    clientes.push(pedido.telefono);
    });

    document.getElementById("totalPedidosPedidos").innerText=pedidos.length;

    document.getElementById("ventasHoyPedidos").innerText="$"+ventas;
document.getElementById("pedidosPendientes").innerText = pendientes;

document.getElementById("clientesHoy").innerText = clientes.length;
    renderPedidos(pedidos);
const promedio = pedidos.length
    ? (ventas / pedidos.length).toFixed(2)
    : 0;

document.getElementById("promedioVenta").innerText =
"$"+promedio;
});
window.cambiarEstado=async(id,estado)=>{

    await updateDoc(doc(db,"pedidos",id),{

        estado

    });

}
window.eliminarPedido=async(id)=>{

    if(!confirm("¿Eliminar pedido?")) return;

    await deleteDoc(doc(db,"pedidos",id));

}
window.verPedido = (id) => {

    const pedido = pedidos.find(p => p.id === id);

    if (!pedido) {
        alert("Pedido no encontrado");
        return;
    }

    let html = "";

    pedido.productos.forEach(producto => {
        html += `
            <div>
                <img src="${producto.imagen}" width="60">
                <b>${producto.nombre}</b>
                <p>Cantidad: ${producto.cantidad}</p>
                <p>Precio: $${producto.precio}</p>
            </div>
        `;
    });

    detallePedido.innerHTML = html;
    modalPedido.classList.add("active");
};
function renderPromociones() {

    const tabla = document.getElementById("tablaPromociones");

    tabla.innerHTML = "";

    productosGlobal.forEach((producto) => {

        tabla.innerHTML += `
        <tr>

            <td>${producto.nombre}</td>

            <td>

                <input
                    type="number"
                    id="descuento_${producto.id}"
                    value="${producto.descuento || 0}"
                    min="0"
                    max="100"
                    style="width:70px">

                %

            </td>

            <td>

                ${producto.oferta
                    ? '<span style="color:green;font-weight:bold;">Activa</span>'
                    : '<span style="color:red;font-weight:bold;">Inactiva</span>'}

            </td>

            <td>

                <button
                onclick="guardarPromocion('${producto.id}')">

                Guardar

                </button>

                <button
                class="btnEliminar"
                onclick="quitarPromocion('${producto.id}')">

                Quitar

                </button>

            </td>

        </tr>
        `;

    });

}
window.guardarPromocion = async (id)=>{

    const descuento = Number(
        document.getElementById("descuento_"+id).value
    );

    await updateDoc(doc(db,"productos",id),{

        oferta:true,

        descuento:descuento

    });

    alert("Promoción guardada");

}
window.quitarPromocion = async(id)=>{

    await updateDoc(doc(db,"productos",id),{

        oferta:false,

        descuento:0

    });

}
const modalPedido = document.getElementById("modalPedido");
const detallePedido = document.getElementById("detallePedido");

document.getElementById("cerrarPedido").onclick = () => {

    modalPedido.classList.remove("active");

};

modalPedido.onclick = (e)=>{

    if(e.target===modalPedido){

        modalPedido.classList.remove("active");

    }

};
const menuMovil = document.getElementById("menuMovil");
const sidebar = document.querySelector(".sidebar");

menuMovil.onclick = () => {

    sidebar.classList.toggle("active");

};
function precioFinal(producto){
    const descuento = producto.descuento || 0;

    let precio = producto.precio;

    if(producto.oferta && descuento > 0){
        precio = precio - (precio * descuento / 100);
    }

    return fix(precio);
}


function calcularTotalPedido(pedido){
    let total = 0;

    pedido.productos.forEach(p => {
        const precio = precioFinal(p);
        total += precio * p.cantidad;
    });

    return fix(total);
}
function fix(n){
    return Number(n.toFixed(2));
}
