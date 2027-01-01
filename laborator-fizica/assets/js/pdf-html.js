(function(global){
    "use strict";

    // Transformă raportul HTML al experimentului într-un PDF text, generat local
    // (fără rețea și fără window.print), identic ca mecanism cu clasele 6, 10 și 11.

    const BLOCK = new Set([
        "P","DIV","SECTION","ARTICLE","HEADER","FOOTER","UL","OL","LI",
        "H1","H2","H3","H4","H5","H6","PRE","BLOCKQUOTE","FIGURE","FIGCAPTION"
    ]);
    const SKIP = new Set(["SCRIPT","STYLE","BUTTON","NOSCRIPT","SVG","CANVAS","IMG","HEAD"]);

    function clean(text){
        return String(text ?? "").replace(/\s+/g, " ").trim();
    }

    function collect(node, lines){
        if(node.nodeType === Node.TEXT_NODE){
            return clean(node.textContent);
        }

        if(node.nodeType !== Node.ELEMENT_NODE || SKIP.has(node.tagName.toUpperCase())){
            return "";
        }

        const tag = node.tagName.toUpperCase();

        if(tag === "TABLE"){
            lines.push("");
            node.querySelectorAll("tr").forEach(row => {
                const cells = Array.from(row.children)
                    .map(cell => clean(cell.textContent))
                    .filter(Boolean);

                if(cells.length){
                    lines.push(cells.join(" | "));
                }
            });
            lines.push("");
            return "";
        }

        if(tag === "BR"){
            lines.push("");
            return "";
        }

        let inline = "";

        node.childNodes.forEach(child => {
            const text = collect(child, lines);

            if(text){
                inline += (inline ? " " : "") + text;
            }
        });

        if(!BLOCK.has(tag)){
            return inline;
        }

        if(inline){
            const heading = /^H[1-6]$/.test(tag);

            if(heading){
                lines.push("");
            }

            lines.push(tag === "LI" ? `- ${inline}` : inline);

            if(heading){
                lines.push("");
            }
        }

        return "";
    }

    function htmlToLines(reportHtml, class9 = false){
        const doc = new DOMParser().parseFromString(String(reportHtml ?? ""), "text/html");
        // Raportul text are font ASCII. Păstrăm notația și rândurile formulelor.
        if(class9){
            for(const formula of doc.querySelectorAll(".formula")){
                for(const node of formula.querySelectorAll("sub, sup")){
                    node.replaceWith((node.tagName === "SUP" ? "^" : "_") + clean(node.textContent));
                }
                for(const br of formula.querySelectorAll("br")) br.replaceWith("\u000c");
                const block = doc.createDocumentFragment();
                for(const raw of formula.textContent.split("\u000c")){
                    const text = clean(raw);
                    if(!text) continue;
                    const line = doc.createElement("p");
                    line.textContent = text.replace(/Fℓ/g, "F * l").replace(/ℓ/g, "l")
                        .replace(/′/g, "'").replace(/([a-zA-Zμη])\u0304/g, "$1_med")
                        .replace(/([A-Z])\u20d7/g, "vec($1)").replace(/ᵧ/g, "_y");
                    block.append(line);
                }
                formula.replaceWith(block);
            }
        }
        const lines = [];
        const trailing = collect(doc.body, lines);

        if(trailing){
            lines.push(trailing);
        }

        return lines.filter((line, index) => line !== "" || lines[index - 1] !== "");
    }

    function class9GradingRows(evaluation){
        const {score, maximumScore} = evaluation;
        if(!Number.isInteger(score) || !Number.isInteger(maximumScore) ||
           maximumScore <= 0 || score < 0 || score > maximumScore){
            throw new Error("Punctajul evaluării conceptuale nu este valid.");
        }

        const conceptualPoints = 2 * score / maximumScore;
        const format = value => value.toLocaleString("ro-RO", {maximumFractionDigits: 2});
        return [
            ["Criteriu", "Obținut", "Maxim"],
            ["Parcurs experimental finalizat", "1", "1"],
            ["Măsurători și unități validate", "2", "2"],
            ["Calcule validate", "3", "3"],
            ["Interpretare și concluzie completate", "2", "2"],
            [`Evaluare conceptuală (${score}/${maximumScore})`, format(conceptualPoints), "2"],
            ["Nota finală (calcul automat)", format(8 + conceptualPoints), "10"]
        ];
    }

    async function saveReport(reportHtml, fileName, title="Raport experiment", options={}){
        const pdf = global.LaboratorPdfLocal;

        if(!pdf){
            throw new Error("Modulul PDF local (pdf-local.js) nu este încărcat.");
        }

        const lines = htmlToLines(reportHtml, Boolean(options.class9Evaluation));

        if(!lines.some(Boolean)){
            throw new Error("Raportul nu conține text.");
        }

        const gradingRows = options.class9Evaluation ? class9GradingRows(options.class9Evaluation) : undefined;
        const blob = pdf.createTextPdfBlob(lines, gradingRows);
        await pdf.saveBlob(blob, fileName, title);
    }

    global.LaboratorPdfHtml = Object.freeze({ htmlToLines, saveReport });
})(globalThis);
