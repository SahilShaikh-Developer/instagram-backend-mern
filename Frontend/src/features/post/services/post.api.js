import axios from 'axios'


const api = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true
})

export async function getFeed({ mode, cursor } = {}) {
    const params = {}

    if (mode !== undefined && mode !== null) {
        params.mode = mode
    }
    if (cursor !== undefined && cursor !== null) {
        params.cursor = cursor
    }

    const response =
        Object.keys(params).length > 0
            ? await api.get("/api/posts/feed", { params })
            : await api.get("/api/posts/feed")

    return response.data
}

export async function createPost(imageFile, caption) {

    const formData = new FormData()

    formData.append("image", imageFile)
    formData.append("caption", caption)

    const response = await api.post("/api/posts", formData)

    return response.data

}

export async function likePost(postId) {
    const response = await api.post(`/api/posts/like/${postId}`)

    return response.data
}

export async function unlikePost(postId) {
    const response = await api.delete(`/api/posts/like/${postId}`)

    return response.data
}

export async function deletePost(postId) {
    const response = await api.delete(`/api/posts/${encodeURIComponent(postId)}`)

    return response.data
}

export async function getComments(postId, { cursor } = {}){
    const params = {}

    if (cursor !== undefined && cursor !== null) {
        params.cursor = cursor
    }

    const response =
        Object.keys(params).length > 0
            ? await api.get(`/api/posts/${encodeURIComponent(postId)}/comments`, { params })
            : await api.get(`/api/posts/${encodeURIComponent(postId)}/comments`)

    return response.data
}

export async function addComment(postId, text){
    const response = await api.post(`/api/posts/${encodeURIComponent(postId)}/comments`, { text })

    return response.data
}

export async function deleteComment(postId, commentId){
    const response = await api.delete(`/api/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}`)

    return response.data
}