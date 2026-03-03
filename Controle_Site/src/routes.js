/*!

=========================================================
* Argon Dashboard React - v1.2.4
=========================================================

* Product Page: https://www.creative-tim.com/product/argon-dashboard-react
* Copyright 2024 Creative Tim (https://www.creative-tim.com)
* Licensed under MIT (https://github.com/creativetimofficial/argon-dashboard-react/blob/master/LICENSE.md)

* Coded by Creative Tim

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

*/
import Index from "views/Index.js";
import Categorias from "views/examples/Categorias.js";
import Produtos from "views/examples/Produtos.js";
import Ingredientes from "views/examples/Ingredientes.js";
import Mesas from "views/examples/Mesas.js";
import DetalheMesa from "views/examples/DetalheMesa.js";
import Relatorios from "views/examples/Relatorios.js";
import Login from "views/examples/Login.js";

var routes = [
  {
    path: "/index",
    name: "Visão Geral",
    icon: "ni ni-tv-2 text-primary",
    component: <Index />,
    layout: "/admin",
  },
  {
    // Este é um separador de menu, não um link
    name: "Gestão",
    layout: "/admin",
  },
  {
    path: "/cardapio",
    name: "Cardápio (Produtos)",
    icon: "ni ni-bullet-list-67 text-orange",
    component: <Produtos />,
    layout: "/admin",
  },
  {
    path: "/categorias",
    name: "Categorias",
    icon: "ni ni-bullet-list-67 text-red",
    component: <Categorias />,
    layout: "/admin",
  },
  {
    path: "/mesas",
    name: "Mesas",
    icon: "ni ni-shop text-orange",
    component: <Mesas />,
    layout: "/admin",
  },
  {
    path: "/estoque",
    name: "Estoque",
    icon: "ni ni-box-2 text-info",
    component: <Ingredientes />,
    layout: "/admin",
  },
  {
    path: "/mesas/:id",
    name: "Detalhe da Mesa",
    icon: "ni ni-shop text-orange",
    component: <DetalheMesa />,
    layout: "/admin",
  },
  {
    path: "/relatorios",
    name: "Relatórios",
    icon: "ni ni-chart-bar-32 text-green",
    component: <Relatorios />,
    layout: "/admin",
  },
  {
    path: "/login",
    name: "Login",
    icon: "ni ni-key-25 text-info",
    component: <Login />,
    layout: "/auth",
  },
];
export default routes;
