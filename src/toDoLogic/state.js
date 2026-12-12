import { ProjectHandler } from "./project";
import { ToDoTask } from "./todos";

export class StateHandler{
    constructor(){
        this.projectCollection = [];
        this.getDataFromLocalStorage();
    }

    // Storage methods

    getDataFromLocalStorage() {
        const raw = localStorage.getItem("projects");
        if (!raw) return;

        const parsedObject = JSON.parse(raw);

        this.projectCollection = parsedObject.map(p => {
            const project = new ProjectHandler(p.projectId, p.projectName, p.projectDescription);

            project.todoCollection = p.todoCollection.map(t => new ToDoTask(t.id, t.title, t.description, t.dueDate, t.priority, t.isDone));
            return project;
        });
    }
    
    saveToStorage() {
        localStorage.setItem("projects", JSON.stringify(this.projectCollection));
    }

    getProjectIndex(projectId){
        const index = this.projectCollection.findIndex(item => item.projectId === projectId);
        if (index === -1) return;
        return index;
    }

    getProjectById(projectId){
        return this.projectCollection.find(project => project.projectId === projectId); 
    }

    addProject(projectId,name, description = ""){
        const newProject = new ProjectHandler(projectId, name, description);
        this.projectCollection.push(newProject);
        this.saveToStorage();
    }

    getProjects(){
        return this.projectCollection;
    }

    deleteProject(projectId){
        const index = this.getProjectIndex(projectId);
        if(index === undefined) return;
        this.projectCollection.splice(index, 1);
        this.saveToStorage();
    }

    editProject(projectId, newProjectName, newProjectDescription){
        const index = this.getProjectIndex(projectId);
        if(index === undefined) return;

        this.projectCollection[index]["projectName"] = newProjectName;
        this.projectCollection[index]["projectDescription"] = newProjectDescription;
        this.saveToStorage();
        
    }

    // TodoTask methods


    getTaskByProjectAndTask(project, taskId){
        return project.find(task => task.id === taskId);
    }

    toggleTodoTask(projectId, taskId){
        const index = this.getProjectIndex(projectId);
        if(index === undefined) return;
        this.projectCollection[index].toggleTodo(taskId);
    }

    toggleTodoTaskById(taskId) {
      for (let project of this.projectCollection) {
        const task = project.todoCollection.find(t => t.id === taskId);
        if (task) {
          task.isDone = !task.isDone;
          return;
        }
      }
    }
     
    showTodoTasks(projectId){ // I have to replace this by returning when UI
        this.projectCollection[this.getProjectIndex(projectId)].showAll();
    }

    createTodoTask(projectId, title, description = "", dueDate, priority){
        const taskId = crypto.randomUUID();
        const index = this.getProjectIndex(projectId);
        if(index === undefined) return;
        this.projectCollection[index].addTodo(taskId, title, description, dueDate, priority);
        this.saveToStorage();
    }

    deleteTodoTask(projectId, taskId){
        const index = this.getProjectIndex(projectId);
        if(index === undefined) return;
        this.projectCollection[index].deleteTodo(taskId);
        this.saveToStorage();
    }

    editTodoTask(projectId, taskId, taskTitle, taskDescription, dueDate, taskPriority){
        const index = this.getProjectIndex(projectId);
        if(index === undefined) return;
        this.projectCollection[index].editTodo(taskId, taskTitle, taskDescription, dueDate, taskPriority);
        this.saveToStorage();
    }

    //filtering methods

    getAllTasks(){
      return this.projectCollection.flatMap(project => project.todoCollection);
    }
  
    getTodayTasks(){
      const today = new Date().toLocaleDateString('en-CA');
      const allTasks = this.getAllTasks();
      return allTasks.filter(todo => todo.dueDate === today);
    }

    searchTasks(query) {
      const cleanQuery = query.toLowerCase().trim();
      if (!cleanQuery) return [];

      return this.getAllTasks().filter(task => {
        const titleMatch = task.title.toLowerCase().includes(cleanQuery);
        const descMatch = task.description?.toLowerCase().includes(cleanQuery);
        return titleMatch || descMatch;
      });
    }

  




}