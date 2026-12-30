// Clean vanilla JS Stream Deck Property Inspector helper (zero jQuery)
let websocket = null;
let uuid = null;
let registerEventName = null;
let actionInfo = {};

function connectElgatoStreamDeckSocket(inPort, inUUID, inRegisterEvent, inInfo, inActionInfo) {
  uuid = inUUID;
  registerEventName = inRegisterEvent;
  actionInfo = JSON.parse(inActionInfo);
  const info = JSON.parse(inInfo);

  websocket = new WebSocket("ws://127.0.0.1:" + inPort);
  if (info && info.colors) {
    addDynamicStyles(info.colors);
  }

  websocket.onopen = () => {
    websocket.send(JSON.stringify({ event: registerEventName, uuid }));
  };

  websocket.onmessage = (evt) => {
    const jsonObj = JSON.parse(evt.data);
    if (jsonObj.event === "didReceiveSettings" && jsonObj.payload && jsonObj.payload.settings) {
      loadConfiguration(jsonObj.payload.settings);
    } else if (jsonObj.event === "sendToPropertyInspector" && jsonObj.payload) {
      loadConfiguration(jsonObj.payload);
    }
  };

  if (actionInfo && actionInfo.payload && actionInfo.payload.settings) {
    loadConfiguration(actionInfo.payload.settings);
  }
}

function decodeFilePath(raw) {
  if (!raw || raw === "No file...") return "";
  try {
    return decodeURIComponent(raw.replace(/^C:\\fakepath\\/i, ""));
  } catch {
    return raw.replace(/^C:\\fakepath\\/i, "");
  }
}

function loadConfiguration(payload) {
  if (!payload || typeof payload !== "object") return;
  for (const key of Object.keys(payload)) {
    const elem = document.getElementById(key);
    if (!elem) continue;

    if (elem.classList.contains("sdCheckbox")) {
      elem.checked = Boolean(payload[key]);
    } else if (elem.classList.contains("sdFile")) {
      const label = document.getElementById(elem.id + "Filename");
      if (label) {
        const val = payload[key] || "";
        label.dataset.fullPath = val;
        label.innerText = val ? val.split(/[\\/]/).pop() : "No file...";
        label.title = val;
      }
    } else if (payload[key] !== undefined && payload[key] !== null) {
      elem.value = payload[key];
    }
  }
}

function collectPayload(clearId) {
  const payload = {};
  const elements = document.getElementsByClassName("sdProperty");

  for (const elem of elements) {
    const key = elem.id;
    if (key === clearId) {
      if (elem.classList.contains("sdFile")) {
        elem.value = "";
        const label = document.getElementById(key + "Filename");
        if (label) {
          label.dataset.fullPath = "";
          label.innerText = "No file...";
          label.title = "";
        }
      }
      payload[key] = "";
      continue;
    }

    if (elem.classList.contains("sdCheckbox")) {
      payload[key] = Boolean(elem.checked);
    } else if (elem.classList.contains("sdFile")) {
      const label = document.getElementById(key + "Filename");
      const picked = decodeFilePath(elem.value);
      if (picked) {
        payload[key] = picked;
        if (label) {
          label.dataset.fullPath = picked;
          label.innerText = picked.split(/[\\/]/).pop();
          label.title = picked;
        }
      } else {
        payload[key] = (label && label.dataset.fullPath) || "";
      }
    } else {
      payload[key] = elem.value;
    }
  }
  return payload;
}

function setSettings() {
  sendSettings(collectPayload(null));
}

function clearFileName(id) {
  sendSettings(collectPayload(id));
}

function sendSettings(payload) {
  if (websocket && websocket.readyState === 1) {
    websocket.send(
      JSON.stringify({
        event: "setSettings",
        context: uuid,
        payload
      })
    );
  }
}

function addDynamicStyles(clrs) {
  const node = document.getElementById("sdpi-dynamic-styles") || document.createElement("style");
  node.id = "sdpi-dynamic-styles";
  const highlight = clrs.highlightColor || "#0078ff";
  const pressedBg = clrs.buttonPressedBackgroundColor || "#303030";
  const pressedText = clrs.buttonPressedTextColor || "#ffffff";
  const pressedBorder = clrs.buttonPressedBorderColor || "#666666";

  node.textContent = `
    input[type="radio"]:checked + label span,
    input[type="checkbox"]:checked + label span {
      background-color: ${highlight};
    }
    .sdpi-file-label > label:active,
    label.sdpi-file-label:active,
    label.sdpi-file-info:active,
    button:active {
      background-color: ${pressedBg};
      color: ${pressedText};
      border-color: ${pressedBorder};
    }
  `;
  if (!node.parentNode) {
    document.head.appendChild(node);
  }
}

window.connectElgatoStreamDeckSocket = connectElgatoStreamDeckSocket;
window.setSettings = setSettings;
window.clearFileName = clearFileName;
