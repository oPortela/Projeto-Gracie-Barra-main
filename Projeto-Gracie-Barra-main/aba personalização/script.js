document.addEventListener('DOMContentLoaded', () => {

    // 1. INICIALIZAÇÃO E CONFIGURAÇÃO
    // =================================

    const canvas = new fabric.Canvas('tshirt-canvas');

    const logoAreas = {
        front: { top: 100, left: 175, maxWidth: 150, maxHeight: 200 },
        sleeve: { top: 150, left: 380, maxWidth: 60, maxHeight: 80 }
    };

    const logoInput = document.getElementById('logo-input');
    const addFrontLogoBtn = document.getElementById('add-front-logo-btn');
    const addSleeveLogoBtn = document.getElementById('add-sleeve-logo-btn');
    const deleteBtn = document.getElementById('delete-btn');
    const downloadBtn = document.getElementById('download-btn');

    let activeArea = null;

    // ---

    // 2. IMAGEM DE FUNDO (CAMISETA)
    // =============================

    // SUBSTITUA "caminho/para/sua/camiseta.png" PELO CAMINHO REAL DO SEU ARQUIVO
    const backgroundImageUrl = "./imagens/quimono.png";

    // O objeto { crossOrigin: 'anonymous' } é ESSENCIAL para o download funcionar.
    // Ele requer que a página seja aberta via um servidor (http://) e não como um arquivo local (file:///).
    fabric.Image.fromURL(backgroundImageUrl, (img) => {
        const canvasAspect = canvas.width / canvas.height;
        const imgAspect = img.width / img.height;
        let scaleX, scaleY, top = 0, left = 0;

        if (imgAspect > canvasAspect) {
            scaleY = canvas.height / img.height;
            scaleX = scaleY;
            left = (canvas.width - img.width * scaleX) / 2;
        } else {
            scaleX = canvas.width / img.width;
            scaleY = scaleX;
            top = (canvas.height - img.height * scaleY) / 2;
        }

        canvas.setBackgroundImage(img, canvas.renderAll.bind(canvas), {
            scaleX, scaleY, top, left, originX: 'left', originY: 'top'
        });

    }, { crossOrigin: 'anonymous' });

    // ---

    // 3. FUNÇÕES PRINCIPAIS
    // =====================

    function addLogoToArea(url, areaName) {
        if (!areaName || !logoAreas[areaName]) return;
        const area = logoAreas[areaName];

        // Também precisa de crossOrigin para que os logos não "contaminem" o canvas.
        fabric.Image.fromURL(url, (img) => {
            const scaleFactor = Math.min(area.maxWidth / img.width, area.maxHeight / img.height);
            img.set({
                top: area.top, left: area.left, scaleX: scaleFactor, scaleY: scaleFactor,
                customData: { area: areaName }
            });
            canvas.add(img);
            canvas.setActiveObject(img);
            limitObjectMovement(img, area);
            canvas.renderAll();
        }, { crossOrigin: 'anonymous' });
    }

    function limitObjectMovement(obj, area) {
        obj.on('moving', () => {
            const objWidth = obj.getScaledWidth(), objHeight = obj.getScaledHeight();
            const areaRight = area.left + area.maxWidth, areaBottom = area.top + area.maxHeight;
            obj.left = Math.max(area.left, Math.min(obj.left, areaRight - objWidth));
            obj.top = Math.max(area.top, Math.min(obj.top, areaBottom - objHeight));
        });
        obj.on('scaling', () => {
            const objWidth = obj.getScaledWidth(), objHeight = obj.getScaledHeight();
            if (objWidth > area.maxWidth) obj.scaleX = area.maxWidth / obj.width;
            if (objHeight > area.maxHeight) obj.scaleY = area.maxHeight / obj.height;
        });
    }

    // ---

    // 4. EVENT LISTENERS (AÇÕES DO USUÁRIO)
    // =======================================

    addFrontLogoBtn.addEventListener('click', () => { activeArea = 'front'; logoInput.click(); });
    addSleeveLogoBtn.addEventListener('click', () => { activeArea = 'sleeve'; logoInput.click(); });

    logoInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => addLogoToArea(event.target.result, activeArea);
            reader.readAsDataURL(e.target.files[0]);
        }
        logoInput.value = '';
    });

    deleteBtn.addEventListener('click', () => {
        const activeObject = canvas.getActiveObject();
        if (activeObject) {
            canvas.remove(activeObject);
            canvas.discardActiveObject().renderAll();
        } else {
            alert("Por favor, selecione um logo para excluir.");
        }
    });

    downloadBtn.addEventListener('click', () => {
        canvas.discardActiveObject().renderAll();
        const link = document.createElement('a');
        link.href = canvas.toDataURL({ format: 'png', quality: 1.0 });
        link.download = 'camiseta-personalizada.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
});