from rest_framework.response import Response
from rest_framework.decorators import api_view
from .models import Product, Catagroy, Cart, CartItem, Order, OrderItem
from .serializers import ProductSerializer, CatagroySerializer, CartSerializer, CartItemSerializer

@api_view(['GET'])
def get_products(request):
    product = Product.objects.all()
    serializer =  ProductSerializer(product, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def get_product(request, pk):
    try:
        product = Product.objects.get(id=pk)
        serializer = ProductSerializer(product, context = {'request': request})
        return Response(serializer.data)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=404)



@api_view(['GET'])
def get_catagorys(request):
    catagory = Catagroy.objects.all()
    serializer =  CatagroySerializer(catagory, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def get_cart(request):
    user = request.user
    cart,created = Cart.objects.get_or_create(user=None)
    serializer = CartSerializer(cart)
    return Response(serializer.data)


@api_view(['POST'])
def add_to_cart(request):
    product_id = request.data.get('product_id')
    product = Product.objects.get(id=product_id)
    cart, created = Cart.objects.get_or_create(user=None)
    item, created = CartItem.objects.get_or_create(cart=cart, product=product)

    if not created:
        item.quantity += 1
        item.save()

    return Response({'message': 'Product added to cart successfully.','cart': CartSerializer(cart).data})



@api_view(['POST'])
def update_cart(request):
    item_id = request.data.get('item_id')
    quantity = request.data.get('quantity')

    if not item_id or not quantity:
        return Response({'error': 'item_id and quantity are required.'}, status=400)

    try:
        item = CartItem.objects.get(id=item_id)
        if int(quantity) <= 0:
           item.delete()
           return Response({'error': 'quantity must be greater than 0. Item removed from cart.'}, status=400)
        item.quantity = quantity
        item.save()
        return Response({'message': 'Cart item updated successfully.', 'cart': CartSerializer(item.cart).data})
    except CartItem.DoesNotExist:
        return Response({'error': 'Cart item not found.'}, status=404)

    

@api_view(['POST'])
def remove_from_cart(request):
    item_id = request.data.get('item_id')
    CartItem.objects.filter(id=item_id).delete()
    return Response({'message': 'Item removed from cart successfully.'})    



@api_view(['POST'])
def create_order(request):
    try:
        data = request.data
        cart_id = data.get('cart_id')   
        name = data.get('name')
        address = data.get('address')
        phone = data.get('phone')

        cart = Cart.objects.first()
        if not cart:
            return Response({'error': 'Cart is empty.'}, status=404)
        
        total = sum(float(item.product.price) * item.quantity for item in cart.items.all())

        # create order
        order = Order.objects.create(
            user = None,
            total=total
        )   

        # create order items
        for item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product=item.product,
                quantity=item.quantity,
                price=item.product.price
            )

        # clear the cart
        cart.items.all().delete()

        return Response({'message': 'Order created successfully.', 'order_id': order.id})
    except Exception as e:
        return Response({'error': str(e)}, status=500)  
    