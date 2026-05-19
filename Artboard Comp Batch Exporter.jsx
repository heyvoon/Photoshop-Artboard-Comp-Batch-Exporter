/**
 * @title       Artboard Comp Batch Exporter
 * @file        Artboard Comp Batch Exporter.jsx
 * @description Automates multi-listing print generation by looping through targeted 
 * Layer Comps (Slogans) and cross-exporting them against selected 
 * Artboards (Tee Shirt Sizes) into dedicated model subfolders.
 * Includes scrollable Listboxes and native ESC loop breaking.
 * @author      André Barbosa de Amaral
 * @version     1.4.0
 * @date        May 2026
 * @system      Adobe Photoshop (SFS Core Architecture)
 * @target      photoshop
 */

#target photoshop

function main() {
    if (app.documents.length === 0) {
        alert("No document open.");
        return;
    }

    var doc = app.activeDocument;
    var comps = doc.layerComps;

    if (comps.length === 0) {
        alert("No Layer Comps found.");
        return;
    }

    // 1. Scan the file for artboard names and indices
    var detectedArtboards = [];
    for (var i = 1; i <= getNumberOfLayers(); i++) {
        if (isArtboardIndex(i)) {
            detectedArtboards.push({
                index: i,
                name: getLayerNameByIndex(i)
            });
        }
    }

    if (detectedArtboards.length === 0) {
        alert("No Artboards detected. Make sure your shirt sizes are inside standard Artboards.");
        return;
    }

    // 2. Map Layer Comps data for UI presentation
    var detectedComps = [];
    for (var c = 0; c < comps.length; c++) {
        detectedComps.push({
            obj: comps[c],
            name: comps[c].name
        });
    }

    // 3. Interactive Selection UI (Listbox layout)
    var config = showSelectionDialog(detectedArtboards, detectedComps);
    if (config === null) return; 

    var selectedArtboards = config.chosenBoards;
    var selectedComps = config.chosenComps;

    // 4. Select Target Folder
    var selectedFolder = Folder.selectDialog("Select base output folder for Printify PNGs");
    if (selectedFolder === null) return; 

    var baseOutputFolderPath = selectedFolder.fsName;

    var options = new ExportOptionsSaveForWeb();
    options.format = SaveDocumentType.PNG;
    options.PNG8 = false; 
    options.transparency = true;

    var allIndices = [];
    for (var d = 0; d < detectedArtboards.length; d++) {
        allIndices.push(detectedArtboards[d].index);
    }

    var totalOperations = selectedComps.length * selectedArtboards.length;
    var currentOperation = 0;

    // 5. Progress Window UI
    var progressWin = new Window("palette", "Artboard Comp Batch Exporter", undefined, {closeButton: false});
    progressWin.textElement = progressWin.add("statictext", undefined, "Initializing batch run...");
    progressWin.textElement.preferredSize.width = 450;
    progressWin.bar = progressWin.add("progressbar", undefined, 0, totalOperations);
    progressWin.bar.preferredSize.width = 450;
    
    var helpText = progressWin.add("statictext", undefined, "HOLD 'ESC' KEY TO ABORT IN THE MIDDLE OF EXPORTING.");
    try {
        var redPen = helpText.graphics.newPen(helpText.graphics.PenType.SOLID_COLOR, [0.8, 0.2, 0.2, 1], 1);
        helpText.graphics.foregroundColor = redPen;
    } catch(e) {}
    
    progressWin.center();
    progressWin.show();

    var aborted = false;

    // 6. Custom Targeted Execution Loop
    for (var j = 0; j < selectedComps.length; j++) {
        if (aborted) { break; }
        
        var currentComp = selectedComps[j].obj;
        currentComp.apply(); 
        
        for (var a = 0; a < selectedArtboards.length; a++) {
            
            // --- ESC KILL SWITCH ---
            var kb = ScriptUI.environment.keyboardState;
            if (kb.keyName == "Escape") {
                aborted = true;
                break;
            }
            
            var targetBoard = selectedArtboards[a];
            
            currentOperation++;
            progressWin.textElement.text = "Exporting (" + currentOperation + "/" + totalOperations + "): " + currentComp.name + " [" + targetBoard.name + "]";
            progressWin.bar.value = currentOperation;
            progressWin.update(); 
            
            isolateArtboardByIndex(targetBoard.index, allIndices);
            
            // --- SUBFOLDER PROVISIONING ENFORCEMENT ---
            // Replaces illegal path characters in artboard name for safety
            var safeArtboardName = targetBoard.name.replace(/[:\/\\*\?\"<>\|]/g, "_");
            var artboardSubFolder = new Folder(baseOutputFolderPath + "/" + safeArtboardName);
            
            if (!artboardSubFolder.exists) {
                artboardSubFolder.create(); // Instantly spin up directory if missing
            }
            
            var safeCompName = currentComp.name.replace(/[:\/\\*\?\"<>\|]/g, "_");
            var fileName = safeCompName + "_" + targetBoard.name + ".png";
            
            // Route target output path explicitly into the isolated subfolder
            var outputFile = new File(artboardSubFolder.fsName + "/" + fileName);
            doc.exportDocument(outputFile, ExportType.SAVEFORWEB, options);
        }
    }

    progressWin.close();
    makeAllLayersVisible(allIndices);

    // 7. Post-execution status routing
    if (aborted) {
        alert("Deployment ABORTED by user. Half-baked folders/files might remain in destination directory.");
    } else {
        alert("Success! Batch processing finished cleanly with subfolder isolation.");
    }
}

// Internal Photoshop Action Manager Functions
function getNumberOfLayers() {
    var ref = new ActionReference();
    ref.putProperty(charIDToTypeID("Prpr"), charIDToTypeID("NmbL"));
    ref.putEnumerated(charIDToTypeID("Dcmn"), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
    return executeActionGet(ref).getInteger(charIDToTypeID("NmbL"));
}

function isArtboardIndex(index) {
    try {
        var ref = new ActionReference();
        ref.putIndex(charIDToTypeID("Lyr "), index);
        var desc = executeActionGet(ref);
        return desc.getBoolean(stringIDToTypeID("artboardEnabled"));
    } catch (e) { return false; }
}

function getLayerNameByIndex(index) {
    var ref = new ActionReference();
    ref.putIndex(charIDToTypeID("Lyr "), index);
    return executeActionGet(ref).getString(charIDToTypeID("Nm  "));
}

function isolateArtboardByIndex(targetIndex, allIndices) {
    for (var i = 0; i < allIndices.length; i++) {
        var idx = allIndices[i];
        var ref = new ActionReference();
        ref.putIndex(charIDToTypeID("Lyr "), idx);
        var desc = new ActionDescriptor();
        desc.putReference(charIDToTypeID("null"), ref);
        if (idx === targetIndex) {
            executeAction(charIDToTypeID("Shw "), desc, DialogModes.NO);
        } else {
            executeAction(charIDToTypeID("Hd  "), desc, DialogModes.NO);
        }
    }
}

function makeAllLayersVisible(allIndices) {
    for (var i = 0; i < allIndices.length; i++) {
        var ref = new ActionReference();
        ref.putIndex(charIDToTypeID("Lyr "), allIndices[i]);
        var desc = new ActionDescriptor();
        desc.putReference(charIDToTypeID("null"), ref);
        executeAction(charIDToTypeID("Shw "), desc, DialogModes.NO);
    }
}

function showSelectionDialog(artboards, layerComps) {
    var win = new Window("dialog", "Deco Studio: Targeted Deployment Setup");
    win.orientation = "column";
    win.alignChildren = ["fill", "top"];
    win.spacing = 15;

    var columnsGroup = win.add("group");
    columnsGroup.orientation = "row";
    columnsGroup.alignChildren = ["fill", "fill"];
    columnsGroup.spacing = 20;

    var leftCol = columnsGroup.add("group");
    leftCol.orientation = "column";
    leftCol.alignChildren = ["fill", "top"];
    leftCol.preferredSize.width = 240;
    
    leftCol.add("statictext", undefined, "1. Choose Slogans (Layer Comps):");
    
    var compRadioGroup = leftCol.add("group");
    compRadioGroup.orientation = "row";
    var radCompsAll = compRadioGroup.add("radiobutton", undefined, "All Comps");
    var radCompsCustom = compRadioGroup.add("radiobutton", undefined, "Custom Select");
    radCompsAll.value = true;

    var compList = leftCol.add("listbox", undefined, undefined, { multiselect: true });
    compList.preferredSize.height = 250;
    compList.enabled = false;

    for (var c = 0; c < layerComps.length; c++) {
        var item = compList.add("item", layerComps[c].name);
        item.selected = true; 
    }

    radCompsAll.onClick = function() { 
        compList.enabled = false; 
        for(var i=0; i<compList.items.length; i++) compList.items[i].selected = true;
    };
    radCompsCustom.onClick = function() { compList.enabled = true; };

    var rightCol = columnsGroup.add("group");
    rightCol.orientation = "column";
    rightCol.alignChildren = ["fill", "top"];
    rightCol.preferredSize.width = 240;
    
    rightCol.add("statictext", undefined, "2. Choose Shirt Models (Artboards):");
    
    var boardRadioGroup = rightCol.add("group");
    boardRadioGroup.orientation = "row";
    var radBoardsAll = boardRadioGroup.add("radiobutton", undefined, "All Sizes");
    var radBoardsCustom = boardRadioGroup.add("radiobutton", undefined, "Custom Select");
    radBoardsAll.value = true;

    var boardList = rightCol.add("listbox", undefined, undefined, { multiselect: true });
    boardList.preferredSize.height = 250;
    boardList.enabled = false; 

    for (var b = 0; b < artboards.length; b++) {
        var bItem = boardList.add("item", artboards[b].name);
        bItem.selected = true; 
    }

    radBoardsAll.onClick = function() { 
        boardList.enabled = false; 
        for(var i=0; i<boardList.items.length; i++) boardList.items[i].selected = true;
    };
    radBoardsCustom.onClick = function() { boardList.enabled = true; };

    var btnGroup = win.add("group");
    btnGroup.alignment = "right";
    var btnCancel = btnGroup.add("button", undefined, "Cancel", {name: "cancel"});
    var btnOk = btnGroup.add("button", undefined, "Begin Export", {name: "ok"});

    if (win.show() === 1) {
        var chosenBoards = [];
        var chosenComps = [];

        if (radBoardsAll.value) {
            for (var x = 0; x < artboards.length; x++) { chosenBoards.push(artboards[x]); }
        } else {
            for (var y = 0; y < boardList.items.length; y++) {
                if (boardList.items[y].selected) { chosenBoards.push(artboards[y]); }
            }
        }

        if (radCompsAll.value) {
            for (var m = 0; m < layerComps.length; m++) { chosenComps.push(layerComps[m]); }
        } else {
            for (var n = 0; n < compList.items.length; n++) {
                if (compList.items[n].selected) { chosenComps.push(layerComps[n]); }
            }
        }
        
        if (chosenBoards.length === 0 || chosenComps.length === 0) {
            alert("Deployment halted: Both Slogans and Artboards require at least 1 target selection.");
            return null;
        }
        
        return { chosenBoards: chosenBoards, chosenComps: chosenComps };
    }
    return null; 
}

main();