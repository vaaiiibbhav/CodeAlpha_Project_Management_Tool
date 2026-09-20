import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// In-Memory storage containers
const store = {
  users: [],
  projects: [],
  tasks: [],
  comments: [],
  activities: [],
};

const generateId = () => crypto.randomBytes(12).toString('hex');

// Helper to compare IDs or objects
export const areIdsEqual = (a, b) => {
  if (!a || !b) return false;
  const strA = typeof a === 'object' && a._id ? a._id.toString() : a.toString();
  const strB = typeof b === 'object' && b._id ? b._id.toString() : b.toString();
  return strA === strB;
};

// --- USER REPOSITORY ---
export const MemoryUser = {
  findOne(query) {
    let user = null;
    if (query.email) {
      const email = query.email.toLowerCase();
      user = store.users.find((u) => u.email.toLowerCase() === email);
    }
    const chain = {
      select() {
        return chain;
      },
      then(resolve) {
        resolve(user ? wrapUser(user) : null);
      },
    };
    return chain;
  },

  findById(id) {
    const user = store.users.find((u) => areIdsEqual(u._id, id));
    const chain = {
      select() {
        return chain;
      },
      then(resolve) {
        resolve(user ? wrapUser(user) : null);
      },
    };
    return chain;
  },

  async find(query = {}) {
    let result = [...store.users];
    if (query.$or) {
      // Basic regex search
      const pattern = query.$or[0]?.name?.$regex || '';
      const regex = new RegExp(pattern, 'i');
      result = result.filter((u) => regex.test(u.name) || regex.test(u.email));
    }
    const chain = {
      select() {
        return chain;
      },
      limit(n) {
        return result.slice(0, n).map(wrapUser);
      },
      then(resolve) {
        resolve(result.map(wrapUser));
      },
    };
    return chain;
  },

  async create(data) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(data.password, salt);
    const newUser = {
      _id: generateId(),
      name: data.name,
      email: data.email.toLowerCase(),
      password: hashedPassword,
      avatar:
        data.avatar ||
        `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(data.name)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    store.users.push(newUser);
    return wrapUser(newUser);
  },
};

function wrapUser(u) {
  return {
    ...u,
    _id: u._id,
    equals(otherId) {
      return areIdsEqual(u._id, otherId);
    },
    async matchPassword(plain) {
      return await bcrypt.compare(plain, u.password);
    },
    toObject() {
      const { password, ...rest } = u;
      return rest;
    },
  };
}

// --- PROJECT REPOSITORY ---
export const MemoryProject = {
  find(query = {}) {
    let list = [...store.projects];
    if (query.$or) {
      const userId = query.$or[0]?.owner;
      list = list.filter(
        (p) =>
          areIdsEqual(p.owner, userId) ||
          p.members.some((m) => areIdsEqual(m, userId))
      );
    }
    return createQueryChain(list, wrapProject, 'projects');
  },

  findById(id) {
    const p = store.projects.find((item) => areIdsEqual(item._id, id));
    const chain = {
      populate() {
        return chain;
      },
      then(resolve) {
        resolve(p ? wrapProject(p) : null);
      },
    };
    return chain;
  },

  async create(data) {
    const newProject = {
      _id: generateId(),
      title: data.title,
      description: data.description || '',
      owner: data.owner,
      members: data.members || [data.owner],
      columns: data.columns || [
        { id: 'todo', title: 'To Do', order: 0, color: 'blue' },
        { id: 'in-progress', title: 'In Progress', order: 1, color: 'amber' },
        { id: 'in-review', title: 'In Review', order: 2, color: 'purple' },
        { id: 'done', title: 'Done', order: 3, color: 'emerald' },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    store.projects.push(newProject);
    return wrapProject(newProject);
  },

  async findByIdAndDelete(id) {
    const idx = store.projects.findIndex((p) => areIdsEqual(p._id, id));
    if (idx !== -1) {
      const [removed] = store.projects.splice(idx, 1);
      return wrapProject(removed);
    }
    return null;
  },

  findOne(query) {
    let p = null;
    if (query.title) {
      p = store.projects.find((item) => item.title === query.title);
    }
    const chain = {
      populate() {
        return chain;
      },
      then(resolve) {
        resolve(p ? wrapProject(p) : null);
      },
    };
    return chain;
  },
};

function wrapProject(p) {
  const ownerObj = store.users.find((u) => areIdsEqual(u._id, p.owner)) || {
    _id: p.owner,
    name: 'Owner',
    email: '',
    avatar: '',
  };
  const membersList = (p.members || []).map((mId) => {
    return (
      store.users.find((u) => areIdsEqual(u._id, mId)) || {
        _id: mId,
        name: 'Member',
        email: '',
        avatar: '',
      }
    );
  });

  const projectInstance = {
    ...p,
    owner: ownerObj,
    members: membersList,
    equals(otherId) {
      return areIdsEqual(p._id, otherId);
    },
    async save() {
      const { owner, members, equals, save, toObject, ...updates } = this;
      Object.assign(p, updates);
      p.updatedAt = new Date();
      return wrapProject(p);
    },
    toObject() {
      return { ...p, owner: ownerObj, members: membersList };
    },
  };
  return projectInstance;
}

// --- TASK REPOSITORY ---
export const MemoryTask = {
  find(query = {}) {
    let list = [...store.tasks];
    if (query.project) {
      list = list.filter((t) => areIdsEqual(t.project, query.project));
    }
    return createQueryChain(list, wrapTask, 'tasks');
  },

  findById(id) {
    const t = store.tasks.find((item) => areIdsEqual(item._id, id));
    const chain = {
      populate() {
        return chain;
      },
      then(resolve) {
        resolve(t ? wrapTask(t) : null);
      },
    };
    return chain;
  },

  findOne(query = {}) {
    let list = [...store.tasks];
    if (query.project) {
      list = list.filter((t) => areIdsEqual(t.project, query.project));
    }
    if (query.columnId) {
      list = list.filter((t) => t.columnId === query.columnId);
    }
    const chain = {
      sort(sortObj = {}) {
        if (sortObj.order === -1) {
          list.sort((a, b) => b.order - a.order);
        } else if (sortObj.order === 1) {
          list.sort((a, b) => a.order - b.order);
        }
        return chain;
      },
      populate() {
        return chain;
      },
      then(resolve) {
        resolve(list[0] ? wrapTask(list[0]) : null);
      },
    };
    return chain;
  },

  async create(data) {
    const newTask = {
      _id: generateId(),
      title: data.title,
      description: data.description || '',
      project: data.project,
      columnId: data.columnId || 'todo',
      order: data.order || 0,
      priority: data.priority || 'Medium',
      assignee: data.assignee || null,
      dueDate: data.dueDate || null,
      labels: data.labels || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    store.tasks.push(newTask);
    return wrapTask(newTask);
  },

  async findByIdAndDelete(id) {
    const idx = store.tasks.findIndex((t) => areIdsEqual(t._id, id));
    if (idx !== -1) {
      const [removed] = store.tasks.splice(idx, 1);
      return wrapTask(removed);
    }
    return null;
  },

  async deleteMany(query) {
    if (query.project) {
      store.tasks = store.tasks.filter((t) => !areIdsEqual(t.project, query.project));
    }
    return { deletedCount: 1 };
  },
};

function wrapTask(t) {
  const assigneeObj = t.assignee
    ? store.users.find((u) => areIdsEqual(u._id, t.assignee)) || null
    : null;

  return {
    ...t,
    assignee: assigneeObj,
    equals(otherId) {
      return areIdsEqual(t._id, otherId);
    },
    async save() {
      const { assignee, equals, save, toObject, ...updates } = this;
      Object.assign(t, updates);
      if (this.assignee && typeof this.assignee === 'object' && this.assignee._id) {
        t.assignee = this.assignee._id;
      }
      t.updatedAt = new Date();
      return wrapTask(t);
    },
    toObject() {
      return { ...t, assignee: assigneeObj };
    },
  };
}

// --- COMMENT REPOSITORY ---
export const MemoryComment = {
  find(query = {}) {
    let list = [...store.comments];
    if (query.task) {
      list = list.filter((c) => areIdsEqual(c.task, query.task));
    }
    return createQueryChain(list, wrapComment, 'comments');
  },

  async findById(id) {
    const c = store.comments.find((item) => areIdsEqual(item._id, id));
    return c ? wrapComment(c) : null;
  },

  async create(data) {
    const newComment = {
      _id: generateId(),
      task: data.task,
      author: data.author,
      content: data.content,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    store.comments.push(newComment);
    return wrapComment(newComment);
  },

  async countDocuments(query) {
    if (query.task) {
      return store.comments.filter((c) => areIdsEqual(c.task, query.task)).length;
    }
    return store.comments.length;
  },

  async aggregate(pipeline) {
    const map = {};
    store.comments.forEach((c) => {
      const taskIdStr = c.task.toString();
      map[taskIdStr] = (map[taskIdStr] || 0) + 1;
    });
    return Object.entries(map).map(([taskId, count]) => ({
      _id: taskId,
      count,
    }));
  },

  async deleteMany(query) {
    if (query.task) {
      if (query.task.$in) {
        const ids = query.task.$in.map((i) => i.toString());
        store.comments = store.comments.filter(
          (c) => !ids.includes(c.task.toString())
        );
      } else {
        store.comments = store.comments.filter(
          (c) => !areIdsEqual(c.task, query.task)
        );
      }
    }
    return { deletedCount: 1 };
  },

  async findByIdAndDelete(id) {
    const idx = store.comments.findIndex((c) => areIdsEqual(c._id, id));
    if (idx !== -1) {
      const [removed] = store.comments.splice(idx, 1);
      return wrapComment(removed);
    }
    return null;
  },
};

function wrapComment(c) {
  const authorObj = store.users.find((u) => areIdsEqual(u._id, c.author)) || {
    _id: c.author,
    name: 'User',
    email: '',
    avatar: '',
  };
  return {
    ...c,
    author: authorObj,
    equals(otherId) {
      return areIdsEqual(c._id, otherId);
    },
    toObject() {
      return { ...c, author: authorObj };
    },
  };
}

// --- ACTIVITY REPOSITORY ---
export const MemoryActivity = {
  find(query = {}) {
    let list = [...store.activities];
    if (query.project) {
      list = list.filter((a) => areIdsEqual(a.project, query.project));
    }
    return createQueryChain(list, wrapActivity, 'activities');
  },

  async create(data) {
    const newActivity = {
      _id: generateId(),
      project: data.project,
      user: data.user,
      action: data.action,
      taskId: data.taskId || null,
      createdAt: new Date(),
    };
    store.activities.push(newActivity);
    return wrapActivity(newActivity);
  },

  async deleteMany(query) {
    if (query.project) {
      store.activities = store.activities.filter(
        (a) => !areIdsEqual(a.project, query.project)
      );
    }
    return { deletedCount: 1 };
  },
};

function wrapActivity(a) {
  const userObj = store.users.find((u) => areIdsEqual(u._id, a.user)) || {
    _id: a.user,
    name: 'Teammate',
    email: '',
    avatar: '',
  };
  const taskObj = a.taskId
    ? store.tasks.find((t) => areIdsEqual(t._id, a.taskId)) || null
    : null;

  return {
    ...a,
    user: userObj,
    taskId: taskObj,
    toObject() {
      return { ...a, user: userObj, taskId: taskObj };
    },
  };
}

// Helper query chain to support .populate(), .sort(), .limit()
function createQueryChain(list, wrapper, type) {
  let processed = [...list];

  const chain = {
    populate() {
      return chain;
    },
    sort(sortObj = {}) {
      if (sortObj.updatedAt === -1 || sortObj.createdAt === -1) {
        processed.sort(
          (a, b) =>
            new Date(b.updatedAt || b.createdAt) -
            new Date(a.updatedAt || a.createdAt)
        );
      } else if (sortObj.order === 1) {
        processed.sort((a, b) => (a.order || 0) - (b.order || 0));
      }
      return chain;
    },
    limit(n) {
      processed = processed.slice(0, n);
      return chain;
    },
    then(resolve, reject) {
      try {
        resolve(processed.map(wrapper));
      } catch (err) {
        reject(err);
      }
    },
  };

  return chain;
}
