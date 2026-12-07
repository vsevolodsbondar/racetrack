import createForm from './authView.js'

export default async function authenticate(accessRoute) {
    const authUrl = `/auth/${encodeURIComponent(accessRoute)}`
    // Checking of existing session
    try {
        const response = await fetch(authUrl, {
            method: 'GET',
            credentials: 'same-origin'
        })

        if (response.status === 204) {
            return true
        }

        if (response.status === 401) {
            return showAuthenticationForm(authUrl)
        }
    } catch (error) {
        console.error(error)
        throw new Error('Authentication server unavailable')
    }
    return showAuthenticationForm(authUrl)
}

function showAuthenticationForm(authUrl) {
    return new Promise((resolve) => {
        createForm()

        const form = document.querySelector("#authForm")

        form.addEventListener("submit", async (event) => {
            event.preventDefault()

            const formData = new FormData(form)
            const accessKey = formData.get("accessKey")

            try {
                const response = await fetch(authUrl, {
                    method: "POST",
                    credentials: 'same-origin',
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ accessKey })
                })

                if (!response.ok) {
                    showAuthError("Authentication failed. Try again.")
                    return
                }

                form.remove()
                resolve(true)

            } catch (error) {
                console.error(error)
                showAuthError("Server connection failed. Try again.")
            }
        })
    })
}

function showAuthError(message) {
    const authErrMsg = document.querySelector("#authErrMsg")

    authErrMsg.textContent = message
    authErrMsg.classList.add("visible")

    setTimeout(() => {
        authErrMsg.classList.remove("visible")
    }, 2000)
}