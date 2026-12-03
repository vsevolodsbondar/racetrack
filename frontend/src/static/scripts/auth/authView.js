export default function createForm() {
    const authWindowDiv = document.createElement("div")
    authWindowDiv.id = "authDiv"
    authWindowDiv.classList.add("auth-container")

    const form = document.createElement("form")
    form.id = "authForm"
    form.classList.add("authForm")

    const label = document.createElement("label")
    label.htmlFor = "accessKeyInput"
    label.textContent = "Enter access key:"

    const input = document.createElement("input")
    input.type = "password"
    input.autocomplete = "off"
    input.id = "accessKeyInput"
    input.name = "accessKey"
    input.required = true

    const inputButton = document.createElement("button")
    inputButton.id = "authButton"
    inputButton.type = "submit"
    inputButton.classList.add("inputButton")
    inputButton.textContent = "Send"

    const authErrMsg = document.createElement("p")
    authErrMsg.id = "authErrMsg"
    authErrMsg.classList.add("auth-error") 

    form.append(label, input, inputButton)
    authWindowDiv.appendChild(form)
    authWindowDiv.appendChild(authErrMsg)
    document.body.appendChild(authWindowDiv)
}

