import instance from './axios.js'

export default {
  family: {
    get: () => instance.get('family'),

    create: body => instance.post('family', body),

    invitations: () => instance.get('family/invitations'),

    invite: body => instance.post('family/invitations', body),

    revoke: id => instance.delete(`family/invitations/${id}`),

    accept: body => instance.post('family/invitations/accept', body),

    removeMember: id => instance.delete(`family/members/${id}`),
  },

  categories: {
    create: body => instance.post('categories', body),

    getAll: params => instance.get('categories', { params }),

    getList: params => instance.get('categories/list', { params }),

    getOne: categoryId => instance.get(`categories/${categoryId}`),

    update: (categoryId, body) => instance.patch(`categories/${categoryId}`, body),

    archive: categoryId => instance.delete(`categories/${categoryId}`),
  },

  users: {
    create: body => instance.post('users', body),

    getAll: params => instance.get('users', { params }),

    getOne: userId => instance.get(`users/${userId}`),

    update: (userId, body) => instance.patch(`users/${userId}`, body),

    delete: userId => instance.delete(`users/${userId}`),
  },

  accounts: {
    create: body => instance.post('accounts', body),

    getAll: params => instance.get('accounts', { params }),

    getList: (params) => instance.get('accounts/list', { params }),

    getOne: accountId => instance.get(`accounts/${accountId}`),

    getActivity: (accountId, params, signal) => instance.get(`accounts/${accountId}/activity`, { params, signal }),

    update: (accountId, body) => instance.patch(`accounts/${accountId}`, body),

    archive: accountId => instance.delete(`accounts/${accountId}`),
  },

  transactions: {
    create: body => instance.post('transactions', body),

    upload: body => instance.post(`transactions/upload`, body),

    getAll: params => instance.get('transactions', { params }),

    getBalanceStatistics: () => instance.get('transactions/statistics/balance'),

    getExpensesCategories: (params) => instance.get('transactions/statistics/expenses-categories', { params }),

    getMaaserAmount: (params) => instance.get('transactions/maaser-amount', { params }),

    getRecurringTransactions: params => instance.get('transactions/recurring', { params }),

    getOne: transactionId => instance.get(`transactions/${transactionId}`),

    update: (transactionId, body) => instance.patch(`transactions/${transactionId}`, body),

    delete: transactionId => instance.delete(`transactions/${transactionId}`),
  },
}
