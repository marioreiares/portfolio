---
title: Cómo crear tu propio buscador de comandos en la terminal con fzf y Zsh
date: 2026-12-05
description: Guarda tus comandos favoritos con categoría y descripción, y encuéntralos al instante con cmds o con un atajo de teclado. Una guía paso a paso con fzf y Zsh.
tags: [terminal, zsh]
---
 
¿Cuántas veces has buscado en Google ese comando de Git que ya habías usado? ¿O te has puesto a darle a la flecha hacia arriba hasta encontrar aquel script que lanzaste la semana pasada?
 
Para no depender tanto de mi memoria, me monté un pequeño **modal en la terminal**: un buscador donde guardo los comandos que quiero tener a mano, cada uno con su categoría y su descripción. Lo abro escribiendo `cmds` o pulsando `Ctrl + G`, busco, le doy a Enter y el comando aparece listo para ejecutar.
 
En esta guía te cuento cómo montarlo paso a paso. Solo necesitas **Zsh**, **fzf** y un archivo de texto.
 
## Qué vamos a construir
 
- Un archivo donde guardas tus comandos, ordenados por categorías.
- Un buscador interactivo con colores que filtra mientras escribes.
- Dos formas de abrirlo: el comando `cmds` y un atajo de teclado.
- El comando elegido se escribe en tu terminal, pero **no se ejecuta solo**. Puedes revisarlo o editarlo antes de pulsar Enter.
 
## Paso 1: instala fzf
 
[fzf](https://github.com/junegunn/fzf) es un buscador difuso para la terminal: le pasas una lista de líneas y te deja filtrarlas escribiendo, aunque no pongas el texto exacto.
 
Yo uso Mac, así que con Homebrew es una sola línea:
 
```bash
brew install fzf
```
 
Zsh ya viene como shell por defecto en macOS desde Catalina, así que por esa parte no tienes que hacer nada.
 
> **Un detalle:** el icono de la lupa del buscador necesita una [Nerd Font](https://www.nerdfonts.com/). Si ves un cuadrado o un símbolo raro, instala una y selecciónala en tu terminal, o cambia el icono por el texto que prefieras.
 
## Paso 2: crea tu archivo de comandos
 
Aquí va a vivir tu colección. Créalo en tu carpeta de usuario:
 
```bash
touch ~/.custom_commands.txt
code ~/.custom_commands.txt
```
 
(Si el comando `code` no te funciona, ábrelo con el editor que quieras.)
 
El formato es muy sencillo:
 
- Una línea que empieza por `#` define una **categoría**.
- Debajo, cada línea es un **comando**, una barra `|` y su **descripción**.
 
Por ejemplo:
 
```text
# Git
git status | Ver el estado del repositorio
git switch -c nombre-rama | Crear una rama y cambiarse a ella
git log --oneline --graph | Ver el historial de forma compacta
 
# Node
npm run dev | Arrancar el servidor de desarrollo
npm outdated | Ver qué dependencias están desactualizadas
 
# Sistema
lsof -i :3000 | Ver qué proceso está usando el puerto 3000
```
 
Todos los comandos pertenecen a la última categoría que aparezca por encima. Si pones alguno antes de la primera categoría, se mostrará como `General`.
 
> **Ojo con las barras:** como `|` se usa para separar el comando de la descripción, este formato no admite comandos que lleven un pipe dentro (como `history | grep git`). Si necesitas guardar uno así, puedes convertirlo en un alias o una función y guardar su nombre.
 
## Paso 3: añade la función a tu `.zshrc`
 
Abre tu archivo de configuración:
 
```bash
code ~/.zshrc
```
 
Y pega esto al final:
 
```shellscript
# 1. Lógica principal que extrae el comando limpio
_seleccionar_cmd() {
  local archivo="$HOME/.custom_commands.txt"
  [[ ! -f "$archivo" ]] && return 1
 
  local seleccion=$(awk -F'|' '
    /^[ \t]*$/ { next }
    /^[ \t]*#/ {
      sub(/^[ \t]*#[ \t]*/, "", $0);
      cat = $0;
      next
    }
    {
      gsub(/^[ \t]+|[ \t]+$/, "", $1);
      gsub(/^[ \t]+|[ \t]+$/, "", $2);
      c = (cat != "" ? cat : "General");
      printf "\033[1;33m%-12s\033[0m │ \033[1;32m%-26s\033[0m │ \033[0;37m%s\033[0m\n", c, $1, $2
    }
  ' "$archivo" | \
    fzf --ansi \
        --height=50% \
        --layout=reverse \
        --border=rounded \
        --margin=1,2 \
        --prompt="󰍉 Search ❯ " \
        --header="Category    │ Command                    │ Description" \
        --color="border:#89b4fa,prompt:#a6e3a1,header:#f9e2af,pointer:#f38ba8")
 
  if [[ -n "$seleccion" ]]; then
    echo "$seleccion" | awk -F'│' '{print $2}' | sed 's/^[[:space:]]*//;s/[[:space:]]*$//'
  fi
}
 
# 2. Para ejecutar escribiendo "cmds" en la terminal
cmds() {
  local cmd=$(_seleccionar_cmd)
  [[ -n "$cmd" ]] && print -z "$cmd"
}
 
# 3. Para lanzar con atajo de teclado (fuerza el redibujado inmediato)
_cmds_widget() {
  local cmd=$(_seleccionar_cmd)
  if [[ -n "$cmd" ]]; then
    LBUFFER+="$cmd"
  fi
  zle reset-prompt
}
zle -N _cmds_widget
bindkey '^G' _cmds_widget
```
 
Guarda y recarga la configuración:
 
```bash
source ~/.zshrc
```
 
¡Ya está! Escribe `cmds` o pulsa `Ctrl + G`.
 
## Cómo funciona por dentro
 
Copiar y pegar está bien, pero mola más entender qué está pasando.
 
### 1. El cerebro: `_seleccionar_cmd`
 
Primero comprueba que tu archivo existe. Si no, sale sin hacer nada.
 
Después entra en juego `awk`, que lee el archivo línea a línea usando `|` como separador:
 
- Las líneas vacías las ignora.
- Si una línea empieza por `#`, guarda el texto como categoría actual.
- En el resto, limpia los espacios sobrantes e imprime tres columnas: categoría, comando y descripción.
 
Los códigos como `\033[1;33m` son **colores ANSI**, y `%-12s` o `%-26s` reservan un ancho fijo para que las columnas queden alineadas.
 
Esa lista se la pasamos a `fzf`:
 
| Opción | Para qué sirve |
| --- | --- |
| `--ansi` | Interpreta los colores |
| `--height=50%` | Ocupa media terminal, dando ese efecto de modal |
| `--layout=reverse` | Pone el buscador arriba y los resultados debajo |
| `--border=rounded` | Dibuja el borde redondeado |
| `--margin=1,2` | Deja aire alrededor |
| `--prompt` | Texto que aparece donde escribes |
| `--header` | Cabecera fija con el nombre de las columnas |
| `--color` | Personaliza los colores |
 
Cuando eliges una línea, el último `awk` se queda con la segunda columna (el comando) y `sed` le quita los espacios. Fíjate en que aquí el separador es `│`, el carácter que dibuja las columnas, y no la barra `|` del archivo.
 
### 2. La puerta de entrada: `cmds`
 
Llama a la función anterior y, si has elegido algo, usa `print -z` para dejar el comando escrito en tu siguiente línea de la terminal.
 
### 3. El atajo: `_cmds_widget`
 
Los atajos de teclado en Zsh funcionan a través de **ZLE** (Zsh Line Editor), el encargado de gestionar la línea que estás escribiendo.
 
- `LBUFFER` es el texto que hay a la izquierda del cursor, así que el comando se inserta justo donde estás.
- `zle reset-prompt` redibuja el prompt al cerrar el buscador.
- `zle -N` registra la función como widget.
- `bindkey '^G'` la asocia a `Ctrl + G`.
 
## Elige tu propio atajo
 
Yo uso `Ctrl + G`, pero puedes poner el que quieras cambiando la última línea. El símbolo `^` representa la tecla Control:
 
```shellscript
bindkey '^F' _cmds_widget   # Ctrl + F
bindkey '^O' _cmds_widget   # Ctrl + O
```
 
Ten en cuenta que muchas combinaciones ya tienen una función asignada y la vas a sustituir. Puedes comprobarlo **antes** de cambiarla:
 
```bash
bindkey '^F'
```
 
## Si algo no funciona
 
- **No se abre nada:** revisa que `~/.custom_commands.txt` existe y que has hecho `source ~/.zshrc`.
- **`command not found: fzf`:** fzf no está instalado o no está en tu `PATH`.
- **El atajo no responde en la terminal de VS Code:** puede que el editor esté capturando `Ctrl + G` antes que Zsh. Busca esa combinación en los atajos de teclado de VS Code y quítala o cámbiala, o usa otra para tu buscador.
- **Las columnas se descuadran:** los comandos de más de 26 caracteres o las categorías de más de 12 empujan el resto. Aumenta esos números en el `printf` y ajusta los espacios del `--header`. Las tildes en las categorías también pueden mover un poco la alineación.
 
## Para terminar
 
Con un archivo de texto y unas pocas líneas de shell tienes una chuleta personal que se abre en un segundo. Lo mejor es que crece contigo: cada vez que te descubras buscando un comando por segunda vez, añádelo a la lista.
 
Si lo montas o le añades alguna mejora, me encantará saberlo. ¡Nos vemos en la terminal! 👋