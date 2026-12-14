import type { Topic } from './course.ts'
export function approaches(p: Topic): Record<string, string> {
  if (p.id === 'fib' || p.id === 'stairs') {
    const base = p.id === 'fib' ? 'n' : '1'
    const zero = p.id === 'fib' ? 0 : 1
    return {
      Recursion: `static int solve(int n) {
    if (n < 2) return ${base};
    return solve(n-1) + solve(n-2);
}`,
      Memoization: `static int solve(int n) {
    return visit(n, new Integer[n+1]);
}
static int visit(int n, Integer[] memo) {
    if (memo[n] != null) return memo[n];
    if (n < 2) return memo[n] = ${base};
    return memo[n] = visit(n-1,memo) + visit(n-2,memo);
}`,
      Table: `static int solve(int n) {
    if (n < 2) return ${base};
    int[] d = new int[n+1];
    d[0] = ${zero}; d[1] = 1;
    for (int i=2; i<=n; i++)
        d[i] = d[i-1] + d[i-2];
    return d[n];
}`,
      Rolling: p.java,
    }
  }
  if (p.id === 'houses')
    return {
      Recursion: `static int solve(int[] a) {
    return visit(a,a.length);
}
static int visit(int[] a,int i) {
    if(i<=0) return 0;
    return Math.max(visit(a,i-1),a[i-1]+visit(a,i-2));
}`,
      Memoization: `static int solve(int[] a) {
    return visit(a,a.length,new Integer[a.length+1]);
}
static int visit(int[] a,int i,Integer[] memo) {
    if(i<=0) return 0;
    if(memo[i]!=null) return memo[i];
    int take=a[i-1]+visit(a,i-2,memo);
    return memo[i]=Math.max(visit(a,i-1,memo),take);
}`,
      Table: `static int solve(int[] a) {
    int[] d=new int[a.length+1];
    for(int i=1;i<=a.length;i++){
        int take=a[i-1]+(i<2?0:d[i-2]);
        d[i]=Math.max(d[i-1],take);
    }
    return d[a.length];
}`,
      Rolling: p.java,
    }
  if (p.id === 'lis')
    return {
      'All earlier endpoints': p.java,
      'Binary search': `static int solve(int[] a) {
    int[] tails = new int[a.length];
    int size = 0;
    for (int x : a) {
        int lo=0, hi=size;
        while(lo<hi) {
            int mid=(lo+hi)/2;
            if(tails[mid]<x) lo=mid+1;
            else hi=mid;
        }
        tails[lo]=x;
        if(lo==size) size++;
    }
    return size;
}`,
    }
  if (['subset', 'count-subsets', 'partition', 'target-sum'].includes(p.id)) {
    const count = p.id === 'count-subsets' || p.id === 'target-sum'
    const setup =
      p.id === 'partition' || p.id === 'target-sum'
        ? `int diff=${p.id === 'partition' ? '0' : '-Math.abs(target)'};
    for(int x:a)diff+=x;
    if(diff<0 || diff%2!=0)return 0;
    int goal=diff/2;`
        : 'int goal=target;'
    return {
      Table: `static ${p.sig} {
    ${setup}
    int[][] d=new int[a.length+1][goal+1];
    d[0][0]=1;
    for(int i=1;i<=a.length;i++){
        int x=a[i-1];
        for(int s=0;s<=goal;s++){
            d[i][s]=d[i-1][s];
            if(s>=x)d[i][s] ${count ? '+=' : '|='} d[i-1][s-x];
        }
    }
    return d[a.length][goal];
}`,
      Rolling: p.java,
    }
  }
  if (p.id === 'stock-k')
    return {
      Table: `static int solve(int[] a,int k) {
    int[][] d=new int[a.length+1][k+1];
    for(int i=2;i<=a.length;i++)
        for(int t=1;t<=k;t++){
            d[i][t]=d[i-1][t];
            for(int j=1;j<i;j++)
                d[i][t]=Math.max(d[i][t],d[j-1][t-1]+a[i-1]-a[j-1]);
        }
    return d[a.length][k];
}`,
      'Running best buy': p.java,
    }
  if (p.id === 'cooldown')
    return {
      'Two days back': `static int solve(int[] a) {
    if(a.length==0)return 0;
    int[] cash=new int[a.length],hold=new int[a.length];
    hold[0]=-a[0];
    for(int i=1;i<a.length;i++){
        cash[i]=Math.max(cash[i-1],hold[i-1]+a[i]);
        hold[i]=Math.max(hold[i-1],(i<2?0:cash[i-2])-a[i]);
    }
    return cash[a.length-1];
}`,
      'Three states': p.java,
    }
  if (p.id === 'bag' || p.id === 'unbounded')
    return {
      Table: `static int solve(int[] w, int[] v, int cap) {
    int[][] d=new int[w.length+1][cap+1];
    for(int i=1;i<=w.length;i++)
        for(int c=1;c<=cap;c++){
            d[i][c]=d[i-1][c];
            if(w[i-1]<=c)
                d[i][c]=Math.max(d[i][c],v[i-1]+d[${p.id === 'bag' ? 'i-1' : 'i'}][c-w[i-1]]);
        }
    return d[w.length][cap];
}`,
      Rolling: p.java,
    }
  if (['paths', 'path-cost'].includes(p.id)) {
    const min = p.id === 'path-cost'
    const invalid = min ? 1000000 : 0
    const combine = min ? 'g[i]+Math.min(up,left)' : 'up+left'
    return {
      Memoization: `static int solve(int[] grid, int cols) {
    int v=visit(grid,cols,grid.length-1,new Integer[grid.length]);
    return ${min ? 'v>=1000000?-1:v' : 'v'};
}
static int visit(int[] g,int c,int i,Integer[] memo){
    if(memo[i]!=null) return memo[i];
    if(g[i]==-1) return memo[i]=${invalid};
    if(i==0) return memo[i]=${min ? 'g[0]' : 1};
    int up=i<c?${invalid}:visit(g,c,i-c,memo);
    int left=i%c==0?${invalid}:visit(g,c,i-1,memo);
    return memo[i]=${combine};
}`,
      Table: `static int solve(int[] g,int c){
    int[] d=new int[g.length];
    for(int i=0;i<g.length;i++){
        int up=i<c?${invalid}:d[i-c];
        int left=i%c==0?${invalid}:d[i-1];
        d[i]=g[i]==-1?${invalid}:i==0?${min ? 'g[0]' : 1}:${combine};
    }
    int v=d[g.length-1];
    return ${min ? 'v>=1000000?-1:v' : 'v'};
}`,
      Rolling: p.java,
    }
  }
  if (p.id === 'coins')
    return {
      Memoization: `static int solve(int[] coins, int amount){
    int ans=visit(coins,amount,new Integer[amount+1]);
    return ans>amount?-1:ans;
}
static int visit(int[] coins,int x,Integer[] memo){
    if(x==0)return 0;
    if(memo[x]!=null)return memo[x];
    int best=1000000;
    for(int c:coins)if(c<=x)best=Math.min(best,1+visit(coins,x-c,memo));
    return memo[x]=best;
}`,
      Table: p.java,
    }
  if (p.id === 'frog')
    return {
      Table: p.java,
      Rolling: `static int solve(int[] h) {
    int prev=0,best=0;
    for(int i=1;i<h.length;i++){
        int next=best+Math.abs(h[i]-h[i-1]);
        if(i>1)next=Math.min(next,prev+Math.abs(h[i]-h[i-2]));
        prev=best; best=next;
    }
    return best;
}`,
    }
  if (p.id === 'lcs' || p.id === 'edit') {
    const edit = p.id === 'edit'
    return {
      Table: p.java,
      Rolling: `static int solve(String a, String b){
    int[] d=new int[b.length()+1];
    ${edit ? 'for(int j=0;j<d.length;j++)d[j]=j;' : ''}
    for(int i=1;i<=a.length();i++){
        int diagonal=d[0];
        d[0]=${edit ? 'i' : '0'};
        for(int j=1;j<=b.length();j++){
            int top=d[j];
            d[j]=a.charAt(i-1)==b.charAt(j-1)
                ? ${edit ? 'diagonal' : '1+diagonal'}
                : ${edit ? '1+Math.min(diagonal,Math.min(top,d[j-1]))' : 'Math.max(top,d[j-1])'};
            diagonal=top;
        }
    }
    return d[b.length()];
}`,
    }
  }
  return { Reference: p.java }
}
