import { api } from "@/lib/api";
import type { Task, CreateTaskInput, UpdateTaskInput } from "@/types/task";


interface ApiResponse<T> {
    success: boolean;
    data: T;
};


export const getTasks = async (): Promise<Task[]> => {
    const response = await api.get<ApiResponse<Task[]>>("/tasks");
        
    return response.data.data;
};

export const createTask = async (
    task: CreateTaskInput
): Promise<Task> => {
    const response = await api.post<ApiResponse<Task>>(
        "/tasks", 
        task
    );

    return response.data.data;
}

export const updateTask = async (
    id: string,
    input: UpdateTaskInput
): Promise<Task> => {
    const reponse = await api.patch<ApiResponse<Task>>(
        `/tasks/${id}`,
        input
    );

    return reponse.data.data;
}

export const deleteTask = async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`);
}